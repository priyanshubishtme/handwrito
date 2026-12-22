const assert = require('node:assert/strict');
const { withSite } = require('./site.cjs');
withSite(async page => {
  await page.goto('index.html');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight / 2, behavior: 'instant' }));
  await page.waitForSelector('.travelling-pen');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForSelector('.travelling-pen', { state: 'hidden' });
  await page.goto('workbooks/');
  await page.locator('.workbook-card').first().dragTo(page.locator('#combine-drop'));
  await page.locator('.add-book').nth(1).click();
  await page.click('#combine-open');
  const combined = await page.inputValue('#practice-text');
  assert.match(combined, /Round loops/);
  assert.match(combined, /a a a a/);
  const download = page.waitForEvent('download');
  await page.click('#download-sheet');
  const file = await download;
  await page.fill('#practice-text', 'Temporary');
  const buffer = await require('node:fs/promises').readFile(await file.path());
  await page.setInputFiles('#sheet-file', {
    name: file.suggestedFilename(), mimeType: 'application/json', buffer
  });
  await page.waitForFunction(() => document.querySelector('#sheet-status').textContent.includes('opened'));
  assert.equal(await page.inputValue('#practice-text'), combined);
  await page.goto('scan/');
  const chooser = page.waitForEvent('filechooser');
  await page.click('#camera-button');
  assert.equal(await (await chooser).element().getAttribute('capture'), 'environment');
  for (const path of ['index.html', 'workbooks/', 'journey/', 'write/', 'scan/', 'backup/']) {
    await page.goto(path);
    for (const width of [320, 390, 768, 850, 1280]) {
      await page.setViewportSize({ width, height: 820 });
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(overflow <= 1, path + ' overflow at ' + width + ' by ' + overflow);
    }
  }
  console.log('Scroll pen, collection, editable download, camera picker and widths passed.');
});
