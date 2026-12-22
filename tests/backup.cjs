const { withSite } = require('./site.cjs');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');

withSite(async page => {
  await page.goto('backup/');
  const journey = 'inkback.journey.v1';
  const workbook = 'inkback-workbook-maker-v1';
  const sample = [
    [journey, JSON.stringify({ completedDays: [{ day: 1 }] })],
    [workbook, JSON.stringify({ text: 'Warm up' })]
  ];
  await page.evaluate(records => {
    for (const [key, value] of records) localStorage.setItem(key, value);
    localStorage.setItem('unrelated', 'keep');
  }, sample);

  async function exportData() {
    const result = page.waitForEvent('download');
    await page.click('#export');
    const file = await result;
    return JSON.parse(await fs.readFile(await file.path(), 'utf8'));
  }

  const backup = await exportData();
  assert.equal(backup.storage.length, 2);
  await page.uncheck('[value=journey]');
  assert.deepEqual((await exportData()).storage, [sample[1]]);
  await page.evaluate(() => localStorage.clear());

  await page.click('summary');
  await page.fill('#paste', JSON.stringify(backup));
  const accept = page.waitForEvent('dialog').then(dialog => dialog.accept());
  await Promise.all([accept, page.click('#restore')]);
  await page.waitForFunction(() => document.querySelector('#transfer-status').textContent.includes('restored'));
  const get = key => page.evaluate(key => localStorage.getItem(key), key);
  assert.equal(await get(journey), null);
  assert.equal(await get(workbook), sample[1][1]);

  await page.check('[value=journey]');
  const cancel = page.waitForEvent('dialog').then(dialog => dialog.dismiss());
  await Promise.all([cancel, page.click('#restore')]);
  assert.equal(await get(journey), null);

  const confirm = page.waitForEvent('dialog').then(dialog => dialog.accept());
  await Promise.all([confirm, page.click('#restore')]);
  await page.waitForFunction(() => document.querySelector('#transfer-status').textContent.includes('restored'));
  assert.equal(await get(journey), sample[0][1]);
  await page.fill('#paste', 'broken');
  await page.click('#restore');
  await page.waitForFunction(() => document.querySelector('#transfer-status').textContent.includes('valid JSON'));
  assert.equal(await get(journey), sample[0][1]);
  assert.equal(await get('unrelated'), null);
  assert.equal(await get(workbook), sample[1][1]);
  await page.goto('workbooks/#workbook-maker');
  assert.equal(await page.inputValue('#practice-text'), 'Warm up');
  console.log('Scoped export, paste, restore and cancellation passed.');
});
