const assert = require('node:assert/strict');
const { withSite } = require('./site.cjs');

// Wait for scroll/resize events and the animation's scheduled paint.
async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (let i = 0; i < 3; i++) {
      await new Promise(resolve => requestAnimationFrame(resolve));
    }
  });
}

async function scroll(page, progress) {
  await page.evaluate(value => {
    const max = document.documentElement.scrollHeight - innerHeight;
    scrollTo({ top: max * value, behavior: 'instant' });
  }, progress);
  await settle(page);
}

async function inspect(page) {
  return page.evaluate(() => {
    const path = document.querySelector('.ink-trail path');
    const pen = document.querySelector('.travelling-pen');
    const resting = document.querySelector('.fountain');
    const style = getComputedStyle(path);
    const penStyle = getComputedStyle(pen);
    const length = path.getTotalLength();
    const remaining = Number.parseFloat(style.strokeDashoffset);
    const drawn = length - remaining;
    const screen = path.getScreenCTM();
    const tip = path.getPointAtLength(drawn).matrixTransform(screen);
    const origin = penStyle.transformOrigin.split(' ').map(parseFloat);
    const transform = new DOMMatrix(penStyle.transform);
    const nib = new DOMPoint(origin[0] + transform.e, origin[1] + transform.f);
    const barrel = pen.getBoundingClientRect();
    const footer = document.querySelector('.site-end .brand').getBoundingClientRect();

    return {
      stroke: style.stroke,
      thickness: parseFloat(style.strokeWidth),
      inkVisible: style.visibility === 'visible',
      penVisible: penStyle.display !== 'none',
      restingVisible: getComputedStyle(resting).visibility === 'visible',
      length,
      drawn,
      remaining,
      nibGap: Math.hypot(tip.x - nib.x, tip.y - nib.y),
      x: tip.x,
      y: tip.y,
      left: barrel.left,
      right: barrel.right,
      footerLeft: footer.left,
      footerTop: footer.top,
      width: innerWidth,
      height: innerHeight,
      scrollWidth: document.documentElement.scrollWidth
    };
  });
}

function checkWriting(state, label) {
  assert.ok(state.inkVisible, label + ' missing stroke');
  assert.ok(state.penVisible, label + ' missing pen');
  assert.ok(!state.restingVisible, label + ' duplicate pen');
  assert.notEqual(state.stroke, 'none');
  assert.ok(state.thickness >= 2);
  assert.ok(state.drawn > 0);
  assert.ok(state.remaining >= -.1);
  assert.ok(state.nibGap < 1, label + ' ink and pen separated');
  assert.ok(state.x > 0 && state.x < state.width, label + ' nib outside width');
  assert.ok(state.y > 0 && state.y < state.height, label + ' nib outside height');
  assert.equal(state.scrollWidth, state.width, label + ' horizontal overflow');
}

async function checkResting(page) {
  assert.ok(await page.locator('.fountain').isVisible());
  assert.ok(await page.locator('.travelling-pen').isHidden());
  assert.ok(await page.locator('.ink-trail path').isHidden());
}

// A visible SVG element alone doesn't guarantee that paint reaches the
// screen. Sample a screenshot behind the nib, using the browser PNG decoder.
async function checkPaint(page) {
  const samples = await page.evaluate(() => {
    const path = document.querySelector('.ink-trail path');
    const length = path.getTotalLength();
    const end = length - parseFloat(getComputedStyle(path).strokeDashoffset);
    const matrix = path.getScreenCTM();
    const points = [];
    for (let offset = 160; offset < 300; offset += 4) {
      const point = path.getPointAtLength(end - offset).matrixTransform(matrix);
      if (point.y > 90 && point.y < innerHeight) {
        points.push([Math.floor(point.x), Math.floor(point.y)]);
      }
    }
    return points;
  });
  assert.ok(samples.length > 10);
  const screenshot = await page.screenshot({ scale: 'css' });
  const matches = await page.evaluate(async ({ png, points }) => {
    const img = new Image();
    img.src = 'data:image/png;base64,' + png;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
    return points.filter(([x, y]) => {
      const [red, green, blue] = ctx.getImageData(x, y, 1, 1).data;
      return blue > red + 60 && blue > green + 40;
    }).length;
  }, { png: screenshot.toString('base64'), points: samples });
  assert.ok(matches > samples.length * .75, 'Blue ink missing from screenshot');
}

async function checkScroll(page, width, height) {
  await page.setViewportSize({ width, height });
  await page.goto('index.html');
  await scroll(page, 0);
  await checkResting(page);
  let previous = 0;
  let midpoint;
  for (const position of [.25, .4, .5, .6, .75, .85, .95, .99, 1]) {
    await scroll(page, position);
    const label = width + 'px at ' + position;
    const state = await inspect(page);
    checkWriting(state, label);
    assert.ok(state.drawn > previous, label + ' stopped drawing');
    previous = state.drawn;
    if (position === .5) {
      midpoint = state.drawn;
      if (height >= 720) await checkPaint(page);
    }
    if (position === 1) {
      assert.ok(state.remaining < 1, label + ' incomplete stroke');
      assert.ok(Math.abs(state.x - state.footerLeft) < 20);
      assert.ok(Math.abs(state.y - state.footerTop) < 20);
    }
  }

  await scroll(page, .5);
  const reverse = await inspect(page);
  checkWriting(reverse, 'reverse');
  assert.ok(Math.abs(reverse.drawn - midpoint) < 1);
  await scroll(page, 0);
  await checkResting(page);
  console.log('Pen and ink passed at', width, height);
}

withSite(async page => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (const [width, height] of [
    [320, 620],
    [390, 844],
    [768, 1024],
    [1024, 768],
    [1366, 768],
    [1920, 1080]
  ]) {
    await checkScroll(page, width, height);
  }

  // Direct fragment navigation starts below the notebook. The pen and
  // already-written part of the line should appear without a second scroll.
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('index.html#tools');
  await settle(page);
  checkWriting(await inspect(page), 'tools bookmark');

  // The fixed artwork must not intercept input anywhere on the page.
  for (const selector of ['.ink-trail', '.ink-trail path', '.travelling-pen']) {
    const mode = await page.locator(selector).evaluate(node => getComputedStyle(node).pointerEvents);
    assert.equal(mode, 'none');
  }
  const tool = page.locator('.tool-grid a').first();
  await tool.click();
  await page.waitForURL('**/journey/');
  assert.equal(await page.locator('.ink-trail').count(), 0);
  await page.goBack();
  await settle(page);
  checkWriting(await inspect(page), 'history navigation');

  // A user can also jump directly from the top to the end of the page.
  await scroll(page, 0);
  await scroll(page, 1);
  const finalStroke = await inspect(page);
  checkWriting(finalStroke, 'direct jump');
  assert.ok(finalStroke.remaining < 1);
  await page.emulateMedia({ media: 'print' });
  await settle(page);
  assert.ok(await page.isHidden('.ink-trail'));
  assert.ok(await page.isHidden('.travelling-pen'));
  await page.emulateMedia({ media: 'screen' });
  await settle(page);
  checkWriting(await inspect(page), 'after printing');

  await scroll(page, .55);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await settle(page);
  await checkResting(page);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await settle(page);
  checkWriting(await inspect(page), 'motion restored');

  await page.setViewportSize({ width: 970, height: 730 });
  await settle(page);
  checkWriting(await inspect(page), 'resized');
  const before = await inspect(page);
  await page.evaluate(() => {
    document.querySelector('#home-comparison').hidden = false;
  });
  await settle(page);
  const after = await inspect(page);
  assert.ok(after.length > before.length);
  checkWriting(after, 'photo comparison');

  await scroll(page, 1);
  await page.locator('.site-end a').last().click();
  await page.waitForFunction(() => scrollY === 0);
  await settle(page);
  await checkResting(page);
});
