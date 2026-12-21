// E-mail field and "save as image" on the confirmation. Run against two builds:
//   python3 build.py                          -> no e-mail field (mailbox not set yet)
//   MAIL_USER=x MAIL_PASS=y python3 build.py  -> e-mail field shown, sent with the booking
const { chromium } = require('playwright');
const B = process.argv[2] || 'http://localhost:8772';
(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); let fail = 0;
  const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };
  const ctx = await b.newContext({ viewport: { width: 1280, height: 860 }, acceptDownloads: true });
  const p = await ctx.newPage(), errs = [], posted = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.clock.setFixedTime(new Date('2026-12-17T09:00:00Z'));
  await p.route('**/*', r => { if (r.request().method() === 'POST') { posted.push(r.request().postData()); return r.fulfill({ status: 200, body: 'ok' }); } return r.request().url().startsWith(B) ? r.continue() : r.abort(); });
  await p.goto(B + '/ru/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(400); await p.evaluate(() => localStorage.clear());
  await p.locator('a.btn[data-det="sea"]').first().click(); await p.waitForTimeout(250); await p.click('#d-book'); await p.waitForTimeout(500);
  const on = await p.isVisible('#q-email');
  console.log('mode:', on ? 'e-mail on' : 'e-mail off');
  await p.fill('#q-name', 'Анна'); await p.fill('#q-contact', '@anna');
  if (on) {
    await p.fill('#q-email', 'anna@mail'); await p.locator('#q-form button[type=submit]:visible').click(); await p.waitForTimeout(400);
    ok(!posted.length && (await p.textContent('#q-msg')).includes('e-mail'), 'a broken e-mail is caught before sending');
    await p.fill('#q-email', 'anna@mail.ru');
  }
  await p.locator('#q-form button[type=submit]:visible').click(); await p.waitForTimeout(900);
  const q = new URLSearchParams(posted[0] || '');
  ok(q.get('guests') === '2' && q.get('lang') === 'ru', 'guests and language sent: ' + q.get('guests') + ' ' + q.get('lang'));
  ok(q.get('email') === (on ? 'anna@mail.ru' : ''), 'e-mail sent: "' + q.get('email') + '"');
  ok(on === await p.isVisible('#q-conf .conf-mail'), 'e-mail notice only when an e-mail was given');
  if (on) ok((await p.textContent('#q-conf .conf-mail')).includes('anna@mail.ru'), 'notice names the address');
  ok((await p.textContent('#q-conf .conf-tip')).includes('скриншот'), 'screenshot tip');
  ok(on !== await p.isVisible('#q-conf a[href^="mailto:"]'), '"by email" button only when no e-mail was sent');
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 4000 }), p.click('#q-conf .conf-img')]);
  const file = await dl.path(), buf = require('fs').readFileSync(file);
  ok(/^PT-1217-\d{3}\.png$/.test(dl.suggestedFilename()) && buf.slice(1, 4).toString() === 'PNG' && buf.length > 20000, 'image downloaded: ' + dl.suggestedFilename() + ' ' + buf.length + ' bytes');
  require('fs').copyFileSync(file, '/tmp/conf-' + (on ? 'on' : 'off') + '.png');
  // tour page
  await p.goto(B + '/en/tours/hon-mun-hon-tam-mud-baths/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(400);
  ok(on === await p.isVisible('#t-email'), 'tour page e-mail field matches');
  await p.fill('#t-name', 'Tom'); await p.fill('#t-contact', on ? 'tom@example.com' : '@tom'); await p.click('#book button[type=submit]'); await p.waitForTimeout(900);
  const q2 = new URLSearchParams(posted[posted.length - 1] || '');
  ok(q2.get('lang') === 'en' && q2.get('guests') === '2' && q2.get('email') === (on ? 'tom@example.com' : ''), 'tour page sends: ' + [q2.get('lang'), q2.get('guests'), q2.get('email')]);
  ok(await p.isVisible('#t-conf .conf-img'), 'tour page has "save as image"');
  ok(!errs.length, 'errors: ' + errs.join(' | '));
  console.log(fail ? `${fail} mail form checks failed` : 'all mail form checks passed');
  await b.close(); process.exit(fail ? 1 : 0);
})();
