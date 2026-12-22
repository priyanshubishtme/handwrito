const assert = require('node:assert/strict');
const { withSite } = require('./site.cjs');

withSite(async (page, base) => {
  const paths = ['index.html', 'journey/', 'workbooks/', 'write/', 'scan/', 'backup/'];
  const links = page.locator('#nav-links a');
  const cta = page.locator('.nav-cta');
  const menu = page.locator('#menu-toggle');

  for (const [index, path] of paths.entries()) {
    await page.goto(path === 'index.html' ? path : path + 'index.html');
    assert.equal(await links.count(), paths.length);
    assert.equal(await links.nth(index).getAttribute('aria-current'), 'page');
    if (path === 'journey/') assert.equal(await cta.count(), 0);
    else assert.equal(await cta.getAttribute('href'), base + 'journey/');
    assert.deepEqual(await links.evaluateAll(items => items.map(a => a.href)),
      paths.map(path => base + path));

    await page.evaluate(() => document.fonts.ready);
    const fonts = await page.evaluate(async () => {
      const styles = [
        '800 32px "Bricolage Grotesque"',
        '16px "DM Sans"',
        '32px Caveat',
        '28px "Homemade Apple"',
        '32px "Dancing Script"',
        '30px "Patrick Hand"',
        '32px "Reenie Beanie"',
      ];
      return Promise.all(styles.map(async style => {
        const fonts = await document.fonts.load(style, 'Hello');
        return fonts.length;
      }));
    });
    assert.deepEqual(fonts, [1, 1, 1, 1, 1, 1, 1]);

    for (const width of [320, 390, 768, 840, 1024, 1440]) {
      await page.setViewportSize({ width, height: 850 });
      const bounds = await page.locator('.nav').boundingBox();
      assert.ok(bounds.height <= 81, path + ' header at ' + width);
      assert.equal(await menu.isVisible(), width <= 820);
      assert.equal(await links.first().isVisible(), width > 820);
      if (width <= 820) {
        await menu.click();
        assert.equal(await menu.getAttribute('aria-expanded'), 'true');
        assert.ok(await links.first().isVisible());
        await page.keyboard.press('Escape');
        assert.equal(await menu.getAttribute('aria-expanded'), 'false');
        assert.ok(await menu.evaluate(node => node === document.activeElement));
      }
    }
    await page.emulateMedia({ media: 'print' });
    assert.ok(await page.isHidden('.site-end'));
    assert.equal(await page.locator('.inkback-backup, [data-backup-controls]').first().isVisible(), false);
    await page.emulateMedia({ media: 'screen' });
  }

  await page.evaluate(() => {
    localStorage.setItem('inkback.journey.v1', JSON.stringify({
      completedDays: [{ day: 1, date: '2026-01-01' }]
    }));
  });
  await page.reload();
  assert.equal(await cta.getAttribute('href'), base + 'journey/#lesson');
  await cta.click();
  await page.waitForURL('**/journey/#lesson');
  assert.ok(await page.locator('#lesson').isVisible());
  console.log('Navigation, local fonts and print controls passed.');
});
