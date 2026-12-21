// Photos: full-screen viewer in the tour sheet and on tour pages; counter and arrows on tour pages.
// Also: a tap on "Details" while the page script is still loading (slow first visit) is held and replayed, not lost to a slow page change.
const { chromium, devices } = require('playwright');
const B = process.argv[2] || 'http://localhost:8772';
(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); let fail = 0;
  const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };
  const block = r => r.request().url().startsWith(B) ? r.continue() : r.abort();
  // computer, tour page
  let ctx = await b.newContext({ viewport: { width: 1280, height: 860 } }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message)); await p.route('**/*', block);
  await p.goto(B + '/ru/tours/hon-mun-hon-tam-mud-baths/', { waitUntil: 'load' });
  const total = await p.locator('.tp-track > *').count();
  ok(await p.textContent('#tp-count') === '1 / ' + total, 'counter ' + await p.textContent('#tp-count'));
  ok(await p.isDisabled('#tp-prev'), 'prev disabled on the first photo');
  await p.click('#tp-next'); await p.waitForTimeout(700);
  ok(await p.textContent('#tp-count') === '2 / ' + total, 'arrow moves to photo 2: ' + await p.textContent('#tp-count'));
  await p.locator('.tp-track > *').nth(1).click(); await p.waitForTimeout(300);
  ok(await p.isVisible('.pv-ov') && await p.locator('.pv-track img').count() === total, 'viewer opens with all photos');
  ok(await p.textContent('.pv-n') === '2 / ' + total, 'viewer starts at the tapped photo: ' + await p.textContent('.pv-n'));
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(600);
  ok(await p.textContent('.pv-n') === '3 / ' + total, 'arrow key in viewer: ' + await p.textContent('.pv-n'));
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  ok(!await p.$('.pv-ov') && !await p.evaluate(() => document.documentElement.classList.contains('pv-open')), 'Esc closes the viewer');
  // computer, home page sheet: Esc closes the viewer only
  await p.goto(B + '/ru/', { waitUntil: 'load' }); await p.waitForTimeout(300);
  await p.locator('a.btn[data-det="x5"]').first().click(); await p.waitForTimeout(400);
  await p.locator('#d-track > *').first().click(); await p.waitForTimeout(300);
  ok(await p.isVisible('.pv-ov') && await p.textContent('.pv-n') === '1 / ' + await p.locator('#d-track > *').count(), 'sheet photo opens the viewer');
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  ok(!await p.$('.pv-ov') && await p.isVisible('#d-track'), 'Esc closes the viewer, the tour sheet stays');
  ok(!errs.length, 'errors: ' + errs.join(' | ')); await ctx.close();
  // phone, tour page: tap, swipe-free close button
  ctx = await b.newContext({ ...devices['iPhone 13'] }); p = await ctx.newPage(); await p.route('**/*', block);
  await p.goto(B + '/ru/tours/hon-mun-hon-tam-mud-baths/', { waitUntil: 'load' });
  await p.locator('.tp-track > *').first().tap(); await p.waitForTimeout(300);
  ok(await p.isVisible('.pv-ov') && await p.isVisible('.pv-x') && !await p.isVisible('.pv-next'), 'phone: viewer with close button, no arrows (swipe)');
  await p.tap('.pv-x'); await p.waitForTimeout(200); ok(!await p.$('.pv-ov'), 'phone: close button');
  // phone, slow first visit: the page script is held back until we release it
  await p.route(B + '/ru/', async r => {
    let h = await (await r.fetch()).text();
    h = h.replace('<script>\n(function () {', '<script>\nwindow.__go = function () {(function () {').replace('  if (window.__ptReplay) window.__ptReplay();   // a tap made while the page was still loading\n})();', '  if (window.__ptReplay) window.__ptReplay();\n})();};');
    r.fulfill({ status: 200, contentType: 'text/html', body: h });
  });
  await p.goto(B + '/ru/', { waitUntil: 'load' }); await p.waitForTimeout(200);
  ok(await p.evaluate(() => typeof window.__go === 'function' && !window.__ptReady), 'test page holds the script back');
  const det = p.locator('a.btn[data-det="x5"]').first(); await det.scrollIntoViewIfNeeded(); await det.tap(); await p.waitForTimeout(600);
  ok(p.url() === B + '/ru/' && await p.evaluate(() => document.documentElement.classList.contains('pt-wait')), 'early tap held, loading bar shown, no page change: ' + p.url());
  await p.evaluate(() => window.__go()); await p.waitForTimeout(500);
  ok(/\/ru\/tours\/hon-mun-hon-tam-mud-baths\/$/.test(p.url()) && await p.isVisible('#d-track') && !await p.evaluate(() => document.documentElement.classList.contains('pt-wait')), 'replayed: the tour sheet opens once the script is ready');
  console.log(fail ? `${fail} gallery checks failed` : 'all gallery checks passed');
  await b.close(); process.exit(fail ? 1 : 0);
})();
