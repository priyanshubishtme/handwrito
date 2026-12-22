const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const types = {
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.html': 'text/html; charset=utf-8',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml'
};

// Keep the repository prefix so root-relative links fail just as on Pages.
async function serve(request, response) {
  const { pathname } = new URL(request.url, 'http://localhost');
  const file = path.resolve(root, pathname.slice('/inkback/'.length) +
    (pathname.endsWith('/') ? 'index.html' : ''));
  const type = types[path.extname(file)];
  if (pathname.startsWith('/inkback/') && file.startsWith(root + path.sep) && type) {
    try {
      const content = await fs.readFile(file);
      response.writeHead(200, { 'Content-Type': type });
      response.end(content);
      return;
    } catch {
      // Missing files follow the same path as invalid URLs.
    }
  }
  response.writeHead(404).end();
}

async function withSite(run) {
  const server = http.createServer(serve);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
    const baseURL = `http://127.0.0.1:${server.address().port}/inkback/`;
    const page = await browser.newPage({ baseURL, reducedMotion: 'reduce' });
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (response.url().startsWith(baseURL) && !response.ok()) {
        errors.push(response.url());
      }
    });
    await run(page, baseURL);
    if (errors.length) throw new Error(errors.join('\n'));
  } finally {
    await browser?.close();
    server.close();
  }
}

module.exports = { withSite };
