const assert = require('node:assert/strict');
const { withSite } = require('./site.cjs');

async function chooseGoal(page, goal) {
  if (await page.isHidden('#setup-form')) {
    await page.click('#views a[href="#progress"]');
    page.once('dialog', dialog => dialog.accept());
    await page.click('#edit-goal');
    assert.equal(await page.textContent('#progress-count'), '0');
  }
  await page.locator('label').filter({ has: page.locator('input[value="' + goal + '"]') }).click();
  await page.locator('label').filter({ has: page.locator('input[value="10"]') }).click();
  await page.click('#setup-form button[type=submit]');
  assert.ok(await page.isHidden('#setup-form'));
}

async function checkLesson(page, day, lang) {
  const example = page.locator('#copy-example');
  const text = await example.innerText();
  assert.ok(text.length > 0);
  assert.equal(await page.locator('.print-lines > span:has(.trace-target)').count(), 6);
  assert.equal(await example.getAttribute('lang'), lang);
  assert.equal(await example.textContent(), await page.textContent('#print-example'));
  assert.equal(await page.textContent('#copy-cue'), await page.textContent('#print-cue'));
  assert.ok(await page.textContent('#copy-cue'));
  const label = 'DAY ' + String(day).padStart(2, '0');
  assert.ok((await page.textContent('#lesson-step')).startsWith(label));
  assert.ok((await page.textContent('#print-stop')).startsWith(label));
  if (process.env.ALL_PRINTS || day === 30) {
    await page.evaluate(() => document.fonts.ready);
    const pdf = await page.pdf({ preferCSSPageSize: true });
    assert.equal(pdf.toString('latin1').match(/\/Type \/Page\b/g).length, 1, label + ' ' + lang);
  }
  return text;
}

withSite(async page => {
  await page.goto('workbooks/');
  assert.equal(await page.locator('.nav-cta').count(), 1);
  await page.fill('#practice-text', 'Keep my workbook');
  await page.goto('journey/');
  assert.equal(await page.locator('.nav-cta').count(), 0);
  assert.ok(await page.isVisible('#setup-form'));
  assert.ok(await page.isHidden('#lesson'));
  await page.click('.adapt summary');
  const sample = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 280;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, 640, 280);
    ctx.font = '80px Caveat';
    ctx.fillStyle = 'black';
    ctx.fillText('My first line', 20, 100);
    ctx.fillText('My next line', 20, 225);
    return canvas.toDataURL().split(',')[1];
  });
  await page.setInputFiles('#sample-file', {
    name: 'practice.png',
    mimeType: 'image/png',
    buffer: Buffer.from(sample, 'base64')
  });
  await page.waitForFunction(() => document.querySelector('#sample-feedback').textContent.includes('Suggested'));
  assert.equal(await page.inputValue('#practice-scale'), 'roomy');
  await page.selectOption('#practice-scale', 'normal');
  await chooseGoal(page, 'semi');
  assert.equal(await page.getAttribute('#setup-tab', 'aria-disabled'), 'true');
  await page.locator('#setup-tab').evaluate(tab => tab.click());
  assert.ok(await page.isHidden('#setup-form'));
  await page.click('#views a[href="#photos"]');
  assert.ok(await page.isVisible('#day1-upload'));
  assert.ok(await page.isHidden('.photos-practice-section'));
  await page.click('#views a[href="#lesson"]');
  await page.reload();
  assert.equal(await page.getAttribute('#copy-example', 'data-font'), 'Caveat');
  const stop = day => page.locator('.journey-stop[data-day-id="' + day + '"]');
  const examples = new Set();
  for (let day = 1; day <= 30; day++) {
    await stop(day).evaluate(button => button.click());
    examples.add(await checkLesson(page, day, 'en'));
  }
  assert.equal(examples.size, 29, 'Day 30 repeats the Day 1 benchmark');
  const model = await page.textContent('#copy-example');
  await page.click('#copy-workbook');
  await page.waitForURL('**/workbooks/#workbook-maker');
  assert.equal(await page.inputValue('#practice-text'), model);
  assert.equal(await page.inputValue('#handwriting-font'), 'Caveat');
  assert.equal(await page.inputValue('#repeat-count'), '4');
  assert.equal(await page.locator('.practice-line').count(), 4);
  assert.equal(await page.locator('.trace-target').first().textContent(), model);
  assert.equal(await page.locator('.practice-line:has(.trace-target)').count(), 4);
  await page.reload();
  assert.equal(await page.inputValue('#practice-text'), 'Keep my workbook');

  await page.goto('journey/');
  await chooseGoal(page, 'cursive');
  assert.equal(await page.getAttribute('#copy-example', 'data-font'), 'Dancing Script');
  examples.clear();
  for (let day = 1; day <= 30; day++) {
    examples.add(await checkLesson(page, day, 'en'));
    assert.ok(await page.isHidden('#continue-lesson'));
    await page.locator('#practice-done').evaluate(button => button.click());
    assert.ok(await page.isVisible('#continue-lesson'));
    if (day < 30) await page.locator('#continue-lesson').evaluate(button => button.click());
  }
  assert.equal(examples.size, 29, 'Day 30 repeats the Day 1 benchmark');
  assert.match(await page.textContent('#continue-lesson'), /Review/);
  await page.reload();
  assert.equal(await page.locator('.journey-stop.is-complete').count(), 30);
  assert.equal(await page.locator('.nav-cta').count(), 0);
  console.log('All 30 days, semi-cursive examples, tracing handoff and completion passed.');
});
