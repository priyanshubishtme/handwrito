const assert = require('node:assert/strict');
const { withSite } = require('./site.cjs');

async function checkPrint(page, count) {
  await page.evaluate(() => document.fonts.ready);
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  const sheets = pdf.toString('latin1').match(/\/Type \/Page\b/g);
  assert.equal(sheets?.length, count, page.url() + ' expected ' + count + ' pages');
}

async function checkRows(page, label) {
  const errors = await page.evaluate(() => {
    const problems = [];
    for (const sheet of document.querySelectorAll('.workbook-page')) {
      const box = sheet.getBoundingClientRect();
      for (const row of sheet.querySelectorAll('.practice-line')) {
        const bounds = row.getBoundingClientRect();
        const samples = row.querySelectorAll('.trace-target');
        if (!samples.length) {
          problems.push('missing guide');
          continue;
        }
        if (bounds.bottom > box.bottom) problems.push('clipped page');
        let previous = bounds.left;
        for (const sample of samples) {
          const rect = sample.getBoundingClientRect();
          if (rect.left < previous || rect.right > bounds.right) problems.push(sample.textContent);
          previous = rect.right;
        }
        if (samples.length > 1 && previous < bounds.right - bounds.width * .04) {
          problems.push('unused right edge');
        }
      }
    }
    return problems;
  });
  assert.deepEqual(errors, [], 'Row bounds for ' + label + ': ' + errors.slice(0, 3));
}

withSite(async page => {
  await page.goto('index.html');
  await page.fill('#home-demo-input', '  ');
  assert.ok(await page.isDisabled('#make-sheet'));
  await page.fill('#home-demo-input', 'Hello');
  await page.selectOption('#home-demo-style', 'Patrick Hand');
  assert.equal(await page.textContent('#home-demo-output'), 'Hello');
  await page.click('#make-sheet');
  await page.waitForURL('**/workbooks/#workbook-maker');
  assert.equal(await page.inputValue('#practice-text'), 'Hello');
  assert.equal(await page.inputValue('#handwriting-font'), 'Patrick Hand');
  await checkPrint(page, 1);

  await page.fill('#workbook-search', 'Cursive joins');
  const cards = page.locator('.workbook-card');
  assert.equal(await cards.count(), 1);
  await cards.first().locator('.card-load').click();
  assert.equal(await page.inputValue('#handwriting-font'), 'Dancing Script');
  await page.fill('#practice-text', 'My own words');
  await page.reload();
  assert.equal(await page.inputValue('#practice-text'), 'My own words');
  await page.fill('#workbook-search', '');
  const count = Number(await page.textContent('#workbook-total'));
  assert.ok(count >= 46);
  for (let i = 0; i < count; i++) {
    const card = cards.nth(i);
    await card.locator('.card-load').evaluate(button => button.click());
    await page.evaluate(() => document.fonts.ready);
    const sheets = await page.locator('.workbook-page').count();
    assert.ok(sheets > 0);
    assert.ok(await page.locator('.activity-block').count());
    await checkRows(page, i);
    if (process.env.ALL_PRINTS || i % 10 === 0) {
      console.log('Printing', i, await card.locator('h3').innerText());
      await checkPrint(page, sheets);
    }
  }

  await page.setViewportSize({ width: 375, height: 820 });
  await page.fill('#practice-text', 'a');
  await page.selectOption('#repeat-count', '5');
  const rows = page.locator('.practice-line');
  assert.equal(await rows.count(), 5);
  assert.ok(await rows.first().locator('.trace-target').count() >= 5);
  await checkRows(page, 'mobile');
  assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
  await checkPrint(page, 1);
  await page.selectOption('#guide-rows', 'first');
  await page.reload();
  assert.equal(await rows.nth(1).locator('.trace-target').count(), 0);
  await page.selectOption('#guide-rows', 'all');
  await page.selectOption('#trace-style', 'empty');
  assert.equal(await page.locator('.trace-target').count(), 0);
  await page.selectOption('#trace-style', 'dark');
  await page.fill('#practice-text', 'W'.repeat(140));
  await page.locator('#letter-size').press('End');
  await page.evaluate(() => document.fonts.ready);
  await checkRows(page, 'wide letters');
  const chunks = await page.locator('.activity-prompt').allTextContents();
  assert.equal(chunks.join(''), 'W'.repeat(140));
  await checkPrint(page, await page.locator('.workbook-page').count());
  await page.setViewportSize({ width: 1280, height: 800 });

  await page.goto('journey/');
  await page.click('#setup-form button[type=submit]');
  await checkPrint(page, 1);
  assert.equal(await page.locator('.journey-stop').count(), 30);
  await page.fill('#practice-note', 'Slower loops');
  await page.locator('[data-check]').first().check();
  await page.click('#practice-done');
  await page.reload();
  assert.match(await page.textContent('#lesson-step'), /DAY 02/);
  await page.click('#views a[href="#the-journey"]');
  await page.locator('.journey-stop').first().click();
  assert.equal(await page.inputValue('#practice-note'), 'Slower loops');
  assert.ok(await page.locator('[data-check]').first().isChecked());
  await page.click('#practice-done');
  await page.click('#continue-lesson');
  assert.match(await page.textContent('#lesson-step'), /DAY 02/);
  console.log('Journey, workbook library, custom practice and PDF counts passed.');
});
