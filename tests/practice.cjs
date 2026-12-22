const assert = require('node:assert/strict');
const { withSite } = require('./site.cjs');

async function checkPrint(page, count) {
  await page.evaluate(() => document.fonts.ready);
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  const sheets = pdf.toString('latin1').match(/\/Type \/Page\b/g);
  assert.equal(sheets?.length, count, page.url() + ' expected ' + count + ' pages');
}

withSite(async page => {
  await page.goto('index.html');
  await page.fill('#home-demo-input', '  ');
  assert.ok(await page.isDisabled('#make-sheet'));
  await page.fill('#home-demo-input', 'नमस्ते');
  await page.selectOption('#home-demo-style', 'Kalam');
  assert.equal(await page.textContent('#home-demo-output'), 'नमस्ते');
  await page.click('#make-sheet');
  await page.waitForURL('**/workbooks/#workbook-maker');
  assert.equal(await page.inputValue('#practice-text'), 'नमस्ते');
  assert.equal(await page.inputValue('#handwriting-font'), 'Kalam');
  await checkPrint(page, 1);

  await page.fill('#workbook-search', 'Cursive joins');
  const cards = page.locator('.workbook-card');
  assert.equal(await cards.count(), 1);
  await cards.first().locator('button').click();
  assert.equal(await page.inputValue('#handwriting-font'), 'Dancing Script');
  await page.fill('#practice-text', 'My own words');
  await page.reload();
  assert.equal(await page.inputValue('#practice-text'), 'My own words');
  await page.fill('#workbook-search', '');
  const count = Number(await page.textContent('#workbook-total'));
  assert.ok(count >= 50);
  for (let i = 0; i < count; i++) {
    const card = cards.nth(i);
    await card.locator('button').evaluate(button => button.click());
    const sheets = await page.locator('.workbook-page').count();
    assert.ok(sheets > 0);
    assert.ok(await page.locator('.activity-block').count());
    if (process.env.ALL_PRINTS || i % 10 === 0) {
      console.log('Printing', i, await card.locator('h3').innerText());
      await checkPrint(page, sheets);
    }
  }

  await page.goto('journey/');
  await checkPrint(page, 1);
  assert.equal(await page.locator('.journey-stop').count(), 30);
  await page.fill('#practice-note', 'Slower loops');
  await page.locator('[data-check]').first().check();
  await page.click('#practice-done');
  await page.reload();
  assert.match(await page.textContent('#lesson-step'), /DAY 02/);
  await page.locator('.journey-stop').first().click();
  assert.equal(await page.inputValue('#practice-note'), 'Slower loops');
  assert.ok(await page.locator('[data-check]').first().isChecked());
  await page.click('#practice-done');
  await page.click('#next-practice-button');
  assert.match(await page.textContent('#lesson-step'), /DAY 02/);
  console.log('Journey, workbook library, custom practice and PDF counts passed.');
});
