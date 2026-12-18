// Booking window: featured tours + other tours, date reset on a new format, phone bar, draft kept, "not sent yet" question.
const { chromium } = require('playwright');
const B = process.argv[2] || 'http://localhost:8772';
(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); let fail = 0;
  const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };
  for (const [w, h, mob] of [[393, 852, true], [1440, 900, false]]) {
    const tag = mob ? 'phone' : 'pc';
    const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: mob, hasTouch: mob }), errs = [], posted = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.clock.setFixedTime(new Date('2026-12-17T09:00:00Z'));   // 16:00 in Vietnam
    await p.route('**/*', r => { if (r.request().method() === 'POST') { posted.push(r.request().postData()); return r.fulfill({ status: 200, body: 'ok' }); } return r.request().url().startsWith(B) ? r.continue() : r.abort(); });
    const open = async det => { await p.goto(B + '/ru/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(400); await p.locator(`a.btn[data-det="${det}"]`).first().click(); await p.waitForTimeout(250); await p.click('#d-book'); await p.waitForTimeout(500); };
    await open('sea');
    await p.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
    ok(await p.isChecked('input[name="q-tour"][value="sea"]'), tag + ' sea chosen');
    ok(/Деревянная лодка/.test(await p.textContent('label:has(input[value="sea"])')), tag + ' sea shows the wooden boat');
    ok(/Скоростной катер/.test(await p.textContent('label:has(input[value="x5"])')), tag + ' Hon Mun + Hon Tam shows the speedboat');
    // pick Wed 23, switch to VIP: the nearest day comes back (bug 1)
    await p.click('#q-date-b'); await p.waitForTimeout(150);
    await p.click('#q-cal .cal-d:not(:disabled) >> text="23"'); await p.waitForTimeout(150);
    ok(await p.inputValue('#q-date') === '2026-12-23', tag + ' picked 23');
    await p.click('#q-fmt-priv'); await p.waitForTimeout(150);
    ok(await p.inputValue('#q-date') === '2026-12-18', tag + ' VIP offers the nearest day 18: ' + await p.inputValue('#q-date'));
    // other tours are one tap away
    ok(!(await p.isVisible('label:has(input[value="x2"])')), tag + ' other tours folded');
    await p.click('#q-more summary'); await p.waitForTimeout(150);
    await p.click('label:has(input[value="x2"]) span'); await p.waitForTimeout(200);
    ok(await p.isChecked('input[name="q-tour"][value="x2"]'), tag + ' other tour chosen');
    ok(await p.isHidden('#q-format'), tag + ' no format choice for a tour without VIP');
    // phone bar shows the total; computer has the side column instead
    const bar = await p.isVisible('#q-bar');
    ok(mob ? bar : !bar, tag + ' bottom bar ' + (mob ? 'shown' : 'hidden'));
    if (mob) ok((await p.textContent('#q-bar-total')).replace(/\u00a0/g, ' ') === '2 180 000 ₫', tag + ' bar total: ' + await p.textContent('#q-bar-total'));
    // Enter in the name goes on to the contact
    await p.fill('#q-name', 'Тест'); await p.press('#q-name', 'Enter');
    ok(await p.evaluate(() => document.activeElement.id) === 'q-contact', tag + ' Enter moves to the contact');
    await p.fill('#q-contact', '@test');
    // closing with a contact typed asks once
    await p.click('#quick .modal-x'); await p.waitForTimeout(200);
    ok(await p.isVisible('#q-stay') && !(await p.isHidden('#quick')), tag + ' asks before closing');
    await p.click('#q-stay-close'); await p.waitForTimeout(200);
    ok(await p.isHidden('#quick'), tag + ' closes without sending');
    // the draft comes back
    await open('x5');
    ok(await p.inputValue('#q-name') === 'Тест' && await p.inputValue('#q-contact') === '@test', tag + ' draft restored');
    ok(await p.isChecked('input[name="q-tour"][value="x5"]'), tag + ' opened with the tour clicked');
    await p.locator('#q-form button[type=submit]:visible').click(); await p.waitForTimeout(600);
    ok(posted.length === 1 && await p.isVisible('#q-done'), tag + ' sent');
    ok(await p.evaluate(() => localStorage.getItem('pt_qdraft')) === null, tag + ' draft forgotten after sending');
    ok(!errs.length, tag + ' errors: ' + errs.join(' | '));
    await p.close();
  }
  console.log(fail ? `${fail} booking checks failed` : 'all booking checks passed');
  await b.close(); process.exit(fail ? 1 : 0);
})();
