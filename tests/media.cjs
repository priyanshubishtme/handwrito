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
    {
      await page.click('#scan-button');
      await page.waitForSelector('#scan-button:enabled', { timeout: 90000 });
      console.log('English', await page.textContent('#scan-status'));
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
  await page.fill('#extracted-text', 'Sunday');
  await page.click('#scan-to-workbook');
  await page.waitForURL('**/workbooks/#workbook-maker');
  assert.equal(await page.inputValue('#practice-text'), 'Sunday');
  await page.goto('scan/');
  const words = 'Practice every day';
  await page.fill('#extracted-text', words);
  const text = await download(page, '#download-text');
  assert.equal(text.toString(), words);
  await page.click('#scan-to-write');
  await page.waitForURL('**/write/');
  assert.equal(await page.inputValue('#message-input'), words);
  await page.click('[aria-controls=design]');
  await page.click('[data-style=cursive]');
  await page.click('[aria-controls=extras]');
  await page.click('[data-doodle=flower]');
  await page.waitForSelector('.placed-doodle');
  await page.setInputFiles('#photo-input', photo);
  await page.fill('#photo-caption', 'Day one');
  const letter = await download(page, '#download-button');
  assert.equal(letter.toString('ascii', 1, 4), 'PNG');
  assert.ok(letter.length > 10000);
  const pdf = await page.pdf({ preferCSSPageSize: true });
  assert.equal(pdf.toString('latin1').match(/\/Type \/Page\b/g).length, 1);
  await page.goto('journey/#lesson');
  await page.fill('#practice-note', words);
  await page.click('#views a[href="#the-journey"]');
  await page.click('.journey-stop[data-day-id="2"]');
  assert.ok(await page.isHidden('.photos-practice-section'));
  await page.click('#views a[href="#photos"]');
  assert.ok(await page.isVisible('.photos-practice-section'));
  await page.setInputFiles('[data-upload-kind=lesson]', photo);
  await page.waitForSelector('[data-remove-lesson-photo]');
  await page.goto('backup/');
  const backup = await download(page, '#export');
  assert.equal(JSON.parse(backup).media.length, 1);
  await page.goto('journey/#lesson');
  await page.fill('#practice-note', 'Changed');
  await page.click('#views a[href="#the-journey"]');
  await page.click('.journey-stop[data-day-id="2"]');
  await page.click('#views a[href="#photos"]');
  await page.click('[data-remove-lesson-photo]');
  await page.waitForFunction(() => document.querySelector('#lesson-photo-status').textContent.includes('removed'));
  page.once('dialog', dialog => dialog.accept());
  await page.goto('backup/');
  await page.setInputFiles('#backup-file', {
    name: 'backup.json',
    mimeType: 'application/json',
    buffer: backup
  });
  await page.click('#restore');
  await page.waitForFunction(() => document.querySelector('#transfer-status').textContent.includes('1 photo restored'));
  await page.goto('journey/#lesson');
  assert.equal(await page.inputValue('#practice-note'), words);
  await page.click('#views a[href="#the-journey"]');
  await page.click('.journey-stop[data-day-id="2"]');
  await page.click('#views a[href="#photos"]');
  await page.waitForSelector('[data-remove-lesson-photo]');
  await page.setInputFiles('#day1-upload', photo);
  await page.waitForSelector('#remove-day1-photo');
  await page.goto('index.html');
  await page.waitForSelector('#home-comparison');
  assert.equal(await page.locator('#home-comparison img').count(), 2);
  console.log('Scan, Write, photos and backup round trip passed.');
});
