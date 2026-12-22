const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { withSite } = require('./site.cjs');

async function download(page, selector) {
  const pending = page.waitForEvent('download');
  await page.click(selector);
  const file = await pending;
  assert.equal(await file.failure(), null);
  return fs.readFile(await file.path());
}

async function sampleImage(page) {
  const data = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 340;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = '64px Arial';
    ctx.fillStyle = 'black';
    ctx.fillText('Practice every day', 60, 150);
    ctx.fillText('One line at a time', 60, 240);
    return canvas.toDataURL().split(',')[1];
  });
  return { name: 'lesson.png', mimeType: 'image/png', buffer: Buffer.from(data, 'base64') };
}

withSite(async page => {
  await page.goto('scan/');
  const photo = await sampleImage(page);
  await page.setInputFiles('#image-upload', photo);
  await page.waitForSelector('#scan-button:enabled');
  const preview = page.locator('#preview-canvas');
  await page.click('#rotate-right');
  assert.ok(await preview.evaluate(c => c.height > c.width));
  await page.click('#rotate-left');
  assert.ok(await preview.evaluate(c => c.height < c.width));
  const image = await download(page, '#download-image');
  assert.equal(image.toString('ascii', 1, 4), 'PNG');
  if (process.env.TEST_OCR) {
    for (const language of ['eng', 'hin+eng']) {
      await page.selectOption('#language-select', language);
      await page.click('#scan-button');
      await page.waitForSelector('#scan-button:enabled', { timeout: 90000 });
      console.log(language, await page.textContent('#scan-status'));
      assert.match(await page.inputValue('#extracted-text'), /Practice/i);
      await page.fill('#extracted-text', '');
    }
  }
  // Never silently shorten a scan when a destination has a smaller limit.
  const longScan = 'a'.repeat(701);
  await page.fill('#extracted-text', longScan);
  await page.click('#scan-to-workbook');
  assert.match(await page.textContent('#scan-status'), /700/);
  assert.equal(await page.inputValue('#extracted-text'), longScan);
  await page.fill('#extracted-text', 'सुबह');
  await page.click('#scan-to-workbook');
  await page.waitForURL('**/workbooks/#workbook-maker');
  assert.equal(await page.inputValue('#practice-text'), 'सुबह');
  assert.equal(await page.inputValue('#handwriting-font'), 'Kalam');
  await page.goto('scan/');
  await page.fill('#extracted-text', 'शुभ दिन');
  await page.click('#scan-to-write');
  await page.waitForURL('**/write/');
  assert.equal(await page.getAttribute('[data-style=hindi]', 'aria-pressed'), 'true');
  await page.goto('scan/');
  const words = 'Practice every day';
  await page.fill('#extracted-text', words);
  const text = await download(page, '#download-text');
  assert.equal(text.toString(), words);
  await page.click('#scan-to-write');
  await page.waitForURL('**/write/');
  assert.equal(await page.inputValue('#message-input'), words);
  await page.click('[data-style=cursive]');
  await page.click('[data-doodle=flower]');
  await page.waitForSelector('.placed-doodle');
  await page.setInputFiles('#photo-input', photo);
  await page.fill('#photo-caption', 'Day one');
  const letter = await download(page, '#download-button');
  assert.equal(letter.toString('ascii', 1, 4), 'PNG');
  assert.ok(letter.length > 10000);
  const pdf = await page.pdf({ preferCSSPageSize: true });
  assert.equal(pdf.toString('latin1').match(/\/Type \/Page\b/g).length, 1);
  await page.goto('journey/');
  await page.fill('#practice-note', words);
  await page.setInputFiles('[data-upload-kind=lesson]', photo);
  await page.waitForSelector('[data-remove-lesson-photo]');
  await page.click('.inkback-backup summary');
  const backup = await download(page, '.inkback-backup-export');
  assert.equal(JSON.parse(backup).media.length, 1);
  await page.fill('#practice-note', 'Changed');
  await page.click('[data-remove-lesson-photo]');
  await page.waitForFunction(() => document.querySelector('#lesson-photo-status').textContent.includes('removed'));
  page.once('dialog', dialog => dialog.accept());
  const reloaded = page.waitForEvent('load');
  await page.setInputFiles('#inkback-backup-file', {
    name: 'backup.json',
    mimeType: 'application/json',
    buffer: backup
  });
  await reloaded;
  assert.equal(await page.inputValue('#practice-note'), words);
  await page.waitForSelector('[data-remove-lesson-photo]');
  console.log('Scan, Write, photos and backup round trip passed.');
});
