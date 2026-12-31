// Order summary ("Ваш заказ") in the quick booking window and on tour pages: totals and what the booking sends.
const { chromium } = require('playwright');
const B = process.argv[2] || 'http://localhost:8772';
(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); let fail = 0;
  const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };
  const p = await b.newPage({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true }), errs = [], posted = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', r => { if (r.request().method() === 'POST') { posted.push(r.request().postData()); return r.fulfill({ status: 200, body: 'ok' }); } return r.request().url().startsWith(B) ? r.continue() : r.abort(); });
  const total = sel => p.evaluate(s => ((document.querySelector(s + ' .cart-total b') || {}).textContent || '').replace(/\u00a0/g, ' '), sel);
  const sent = i => decodeURIComponent((posted[i] || '').replace(/\+/g, ' '));
  // quick booking window
  await p.goto(B + '/ru/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(500);
  await p.locator('a.btn[data-det="x5"]').first().click(); await p.waitForTimeout(300); await p.click('#d-book'); await p.waitForTimeout(500);
  await p.selectOption('#q-children', '1');
  ok(await total('#q-cart') === '2 590 000 ₫', 'quick x5 2 adults + 1 child: ' + await total('#q-cart'));
  await p.click('#q-fmt-priv'); await p.waitForTimeout(100);
  ok(await total('#q-cart') === '5 000 000 ₫', 'quick x5 private, 3 people paid as 4: ' + await total('#q-cart'));
  await p.selectOption('#q-adults', '4'); await p.selectOption('#q-children', '0');
  await p.fill('#q-name', 'T'); await p.fill('#q-contact', '@t'); await p.locator('#q-form button[type=submit]:visible').click(); await p.waitForTimeout(600);
  ok(/total=VIP 4 x 1,250,000 = 5,000,000 \| TOTAL 5,000,000 VND/.test(sent(0)), 'quick sends total: ' + sent(0));
  // tour pages
  await p.goto(B + '/ru/tours/nha-trang-bay-boat-tour/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(300);
  await p.click('label:has(input[name="t-fmt"][value="private"]) span'); await p.waitForTimeout(200);
  ok(await total('#t-cart') === '7 200 000 ₫', 'page sea VIP boat, 2 guests = 7 000 000 + 1 ticket: ' + await total('#t-cart'));
  await p.selectOption('#t-adults', '4'); await p.selectOption('#t-children', '1');
  ok(await total('#t-cart') === '7 600 000 ₫', 'VIP boat, 4 adults + 1 child = 7 000 000 + 3 × 200 000 (children free): ' + await total('#t-cart'));
  ok((await p.textContent('#t-cart')).replace(/\u00a0/g, ' ').includes('Билеты (со 2-го взрослого)'), 'tickets row shown');
  await p.selectOption('#t-adults', '1'); await p.selectOption('#t-children', '3');
  ok(await total('#t-cart') === '7 000 000 ₫', 'VIP boat, 1 adult + 3 children = 7 000 000: ' + await total('#t-cart'));
  await p.selectOption('#t-children', '0');
  await p.selectOption('#t-adults', '1'); await p.selectOption('#t-children', '0');
  ok(await total('#t-cart') === '7 000 000 ₫' && !(await p.textContent('#t-cart')).includes('Билеты'), 'VIP boat, 1 guest: no tickets row');
  await p.fill('#t-name', 'T'); await p.fill('#t-contact', '@t'); await p.selectOption('#t-adults', '3'); await p.click('#book button[type=submit]'); await p.waitForTimeout(600);
  ok(/total=VIP boat 7,000,000 \+ tickets 2 x 200,000 = 400,000 \| TOTAL 7,400,000 VND/.test(sent(1)), 'VIP boat sent: ' + sent(1));
  await p.goto(B + '/en/tours/bai-tranh-coral-bay/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(300);
  await p.selectOption('#t-children', '2');
  ok(await total('#t-cart') === '2,180,000 ₫', 'page x1 EN 2 adults + 2 children: ' + await total('#t-cart'));
  await p.selectOption('#t-adults', '10+');
  ok(/^\d/.test(await total('#t-cart')), 'page 10+ adults: plain total: ' + await total('#t-cart'));
  await p.fill('#t-name', 'T'); await p.fill('#t-contact', '@t'); await p.click('#book button[type=submit]'); await p.waitForTimeout(600);
  ok(/date=\d{4}-\d\d-\d\d&adults=10\+&children=2&total=adults 10 x 640,000/.test(sent(2)), 'page sends date, party and total: ' + sent(2));
  ok(!errs.length, 'errors: ' + errs.join(' | '));
  console.log(fail ? `${fail} cart checks failed` : 'all cart checks passed');
  await b.close(); process.exit(fail ? 1 : 0);
})();
