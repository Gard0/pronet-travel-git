// Confirmation after a booking: the number is shown and sent with the booking; the text to keep holds the order,
// next steps, contacts and company details; same on tour pages.
const { chromium } = require('playwright');
const B = process.argv[2] || 'http://localhost:8772';
(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); let fail = 0;
  const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };
  const p = await b.newPage({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true }), errs = [], posted = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.clock.setFixedTime(new Date('2026-12-17T09:00:00Z'));
  await p.route('**/*', r => { if (r.request().method() === 'POST') { posted.push(r.request().postData()); return r.fulfill({ status: 200, body: 'ok' }); } return r.request().url().startsWith(B) ? r.continue() : r.abort(); });
  await p.goto(B + '/ru/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(400); await p.evaluate(() => localStorage.clear());
  await p.locator('a.btn[data-det="x5"]').first().click(); await p.waitForTimeout(250); await p.click('#d-book'); await p.waitForTimeout(500);
  await p.fill('#q-name', 'Анна'); await p.fill('#q-contact', '@anna');
  await p.locator('#q-form button[type=submit]:visible').click(); await p.waitForTimeout(800);
  const sent = decodeURIComponent((posted[0] || '').match(/order=([^&]*)/)[1]);
  ok(/^PT-1217-\d{3}$/.test(sent), 'order number sent: ' + sent);
  ok(await p.textContent('#q-conf .conf-no') === 'Заявка № ' + sent, 'same number shown');
  const text = decodeURIComponent(new URL(await p.getAttribute('#q-conf a[href^="https://t.me/share"]', 'href')).searchParams.get('text'));
  for (const part of ['Заявка № ' + sent + ' принята', 'Пятница, 18 декабря', 'Итого: 1 920 000 ₫ (≈ $73)', 'Что дальше:', '@Boat_nhatrang', 'CÔNG TY TNHH PRONET SERVICES', '4202052054'])
    ok(text.replace(/\u00a0/g, ' ').includes(part), 'text has "' + part + '"');
  ok(!await p.$('#q-conf a[href^="mailto:"]'), 'no "by email" button (it did nothing on phones without a mail app)');
  await p.goto(B + '/en/tours/nha-trang-bay-boat-tour/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(400);
  await p.fill('#t-name', 'Tom'); await p.fill('#t-contact', '@tom'); await p.click('#book button[type=submit]'); await p.waitForTimeout(900);
  const sent2 = decodeURIComponent((posted[1] || '').match(/order=([^&]*)/)[1]);
  ok(await p.isVisible('#t-conf') && await p.textContent('#t-conf .conf-no') === 'Booking No. ' + sent2, 'tour page confirmation: ' + sent2);
  ok(!errs.length, 'errors: ' + errs.join(' | '));
  console.log(fail ? `${fail} confirmation checks failed` : 'all confirmation checks passed');
  await b.close(); process.exit(fail ? 1 : 0);
})();
