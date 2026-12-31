// Cookie choice and privacy consent (run WITHOUT the _consent.js preload):
// - analytics (GTM) loads only after "Accept"; "Decline" keeps it off; the choice is remembered; "Cookie settings" reopens it
// - every booking form (quick booking, main form, tour page, chat) sends only with the consent box ticked, and sends consent=yes, <time>
// - without the tick the guest sees the phone and the e-mail instead
// - privacy page in 4 languages; AI files: robots, llms.txt, tours.json
const { chromium } = require('playwright');
const B = process.argv[2] || 'http://localhost:8772';
(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); let fail = 0;
  const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
  const ctx = await b.newContext({ viewport: { width: 1280, height: 860 } });
  const p = await ctx.newPage(), errs = [], posted = [], gtm = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.clock.setFixedTime(new Date('2026-12-17T09:00:00Z'));
  await p.route('**/*', r => {
    const u = r.request().url();
    if (/googletagmanager\.com\/gtm\.js/.test(u)) { gtm.push(u); return r.fulfill({ status: 200, contentType: 'text/javascript', body: '' }); }
    if (r.request().method() === 'POST') { posted.push(r.request().postData()); return r.fulfill({ status: 200, body: 'ok' }); }
    return u.startsWith(B) ? r.continue() : r.abort();
  });
  // ---- cookies
  await p.goto(B + '/ru/', { waitUntil: 'load' }); await p.waitForTimeout(500); await p.mouse.wheel(0, 300); await p.waitForTimeout(400);
  ok(await p.isVisible('.ck'), 'banner shown on the first visit');
  ok((await p.textContent('.ck')).includes('Принять'), 'banner in Russian');
  ok(!gtm.length, 'no analytics before a choice (even after scrolling)');
  await p.click('.ck-no'); await p.waitForTimeout(300);
  ok(!await p.isVisible('.ck') && !gtm.length, 'Decline: banner gone, analytics still off');
  await p.reload({ waitUntil: 'load' }); await p.waitForTimeout(500); await p.mouse.wheel(0, 300); await p.waitForTimeout(300);
  ok(!await p.isVisible('.ck') && !gtm.length, 'Decline remembered after reload');
  await p.click('footer [data-ck]'); await p.waitForTimeout(200);
  ok(await p.isVisible('.ck'), '"Cookie settings" reopens the choice');
  await p.click('.ck-yes'); await p.waitForTimeout(300);
  ok(gtm.length === 1, 'Accept: analytics loads at once');
  const cs = await p.evaluate(() => (window.dataLayer || []).filter(x => x && x[0] === 'consent').map(x => x[1] + ':' + x[2].analytics_storage));
  ok(cs.join() === 'default:denied,update:granted', 'consent signals for Google: ' + cs.join());
  await p.reload({ waitUntil: 'load' }); await p.waitForTimeout(600);
  ok(!await p.isVisible('.ck') && gtm.length === 2, 'Accept remembered: no banner, analytics loads');
  ok(await p.getAttribute('footer [data-pc-link]', 'href') === '/ru/privacy/', 'footer privacy link');
  await p.click('.lang button[data-lang="fr"]').catch(() => p.evaluate(() => document.querySelector('[data-lang="fr"]').click())); await p.waitForTimeout(400);
  ok(await p.getAttribute('footer [data-pc-link]', 'href') === '/fr/privacy/', 'privacy link follows the language switch');
  await p.evaluate(() => document.querySelector('[data-lang="ru"]').click()); await p.waitForTimeout(300);

  // ---- quick booking
  await p.locator('a.btn[data-det="sea"]').first().click(); await p.waitForTimeout(250); await p.click('#d-book'); await p.waitForTimeout(500);
  await p.fill('#q-name', 'Анна'); await p.fill('#q-contact', '@anna');
  await p.locator('#q-form button[type=submit]:visible').first().click(); await p.waitForTimeout(400);
  ok(!posted.length, 'quick booking: not sent without consent');
  ok(await p.isVisible('#q-form .pc-alt'), 'quick booking: shows how to call or e-mail instead');
  ok(await p.isVisible('#q-form .pc-alt a[href="mailto:travel@pronetservicesvn.com"]') && await p.isVisible('#q-form .pc-alt a[href="tel:+84389935306"]'), 'phone and e-mail links');
  await p.check('#q-form .pc-box'); await p.waitForTimeout(100);
  ok(!await p.isVisible('#q-form .pc-alt'), 'ticking the box hides the hint');
  await p.locator('#q-form button[type=submit]:visible').first().click(); await p.waitForTimeout(900);
  ok(posted.length === 1 && /^yes, 2026-12-17T/.test(new URLSearchParams(posted[0]).get('consent')), 'quick booking sent with consent: ' + new URLSearchParams(posted[0] || '').get('consent'));
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);

  // ---- main form
  await p.goto(B + '/en/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(400);
  await p.fill('#f-name', 'Tom'); await p.fill('#f-contact', '@tom'); await p.click('#lead-form button[type=submit]'); await p.waitForTimeout(400);
  ok(posted.length === 1 && await p.isVisible('#lead-form .pc-alt'), 'main form: not sent without consent, hint shown');
  ok((await p.textContent('#lead-form .pc')).includes('I agree'), 'main form consent text in English');
  await p.check('#lead-form .pc-box'); await p.click('#lead-form button[type=submit]'); await p.waitForTimeout(800);
  ok(posted.length === 2 && /^yes, /.test(new URLSearchParams(posted[1]).get('consent')), 'main form sent with consent');

  // ---- tour page
  await p.goto(B + '/vi/tours/hon-mun-hon-tam-mud-baths/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(400);
  ok(!await p.isVisible('.ck'), 'choice remembered on tour pages');
  await p.fill('#t-name', 'Lan'); await p.fill('#t-contact', '0909'); await p.click('#book button[type=submit]'); await p.waitForTimeout(400);
  ok(posted.length === 2 && await p.isVisible('#book .pc-alt'), 'tour page: not sent without consent, hint shown');
  ok((await p.textContent('#book .pc')).includes('Tôi đồng ý'), 'tour page consent text in Vietnamese');
  ok(await p.getAttribute('#book .pc a', 'href') === '/vi/privacy/', 'tour page privacy link');
  await p.check('#book .pc-box'); await p.click('#book button[type=submit]'); await p.waitForTimeout(800);
  ok(posted.length === 3 && /^yes, /.test(new URLSearchParams(posted[2]).get('consent')), 'tour page sent with consent');
  ok(await p.isVisible('.tp-terms'), 'booking terms visible on the tour page');

  // ---- chat assistant
  await p.goto(B + '/en/', { waitUntil: 'load' }); await p.waitForTimeout(600);
  await p.click('.pb-fab'); await p.waitForTimeout(700);
  const human = p.locator('.pb-chip, .pb-c button, button').filter({ hasText: 'Contact a manager' }).first();
  await human.click(); await p.waitForTimeout(500);
  const f = p.locator('form.pb-f').last();
  await f.locator('input').nth(0).fill('Ann'); await f.locator('input:not([type=checkbox])').nth(1).fill('@ann');
  await f.locator('button[type=submit]').click(); await p.waitForTimeout(400);
  ok(posted.length === 3 && await f.locator('.pc-alt').isVisible(), 'chat: not sent without consent, hint shown');
  await f.locator('.pc-box').check(); await f.locator('button[type=submit]').click(); await p.waitForTimeout(800);
  ok(posted.length === 4 && /^yes, /.test(new URLSearchParams(posted[3]).get('consent')), 'chat sent with consent');

  // ---- privacy page, other languages
  for (const [l, w] of [['ru', 'Политика конфиденциальности'], ['en', 'Privacy policy'], ['fr', 'Politique de confidentialité'], ['vi', 'Chính sách bảo mật']]) {
    const r = await p.goto(B + '/' + l + '/privacy/'); const h = await p.textContent('h1'), t = await p.textContent('main');
    ok(r.ok() && h === w && t.includes('4202052054') && t.includes('travel@pronetservicesvn.com'), 'privacy page ' + l);
  }
  const p2 = await b.newPage(); const g2 = [];
  await p2.route('**/*', r => /googletagmanager/.test(r.request().url()) ? (g2.push(1), r.abort()) : r.continue());
  await p2.goto(B + '/fr/privacy/', { waitUntil: 'load' }); await p2.waitForTimeout(400);
  ok((await p2.textContent('.ck')).includes('Accepter') && !g2.length, 'new visitor on a French page: French banner, no analytics');
  await p2.close();

  // ---- AI files
  const robots = await (await p.request.get(B + '/robots.txt')).text();
  ok(/User-agent: GPTBot\nAllow: \//.test(robots) && /User-agent: \*\nAllow: \//.test(robots) && robots.includes('llms.txt'), 'robots: all bots allowed, AI bots named');
  const llms = await (await p.request.get(B + '/llms.txt')).text();
  ok(llms.startsWith('# PRONET Travel') && llms.includes('/en/tours/ganh-nhay-secret-cove/') && llms.includes('17:00') && llms.includes('refund'), 'llms.txt summary');
  const cat = await (await p.request.get(B + '/tours.json')).json();
  const sea = cat.tours.find(t => t.id === 'sea'), hm = cat.tours.find(t => t.id === 'honmun');
  ok(cat.tours.length === 10 && sea.price_adult_vnd === 900000 && sea.shared_group_weekdays.join() === 'Monday,Wednesday,Saturday' && hm.price_child_vnd === 630000, 'tours.json catalog');
  ok(['ru', 'en', 'fr', 'vi'].every(l => sea.text[l].name && sea.text[l].booking_terms.length === 4), 'tours.json in 4 languages');

  ok(!errs.length, 'page errors: ' + errs.join(' | '));
  console.log(fail ? `${fail} consent checks failed` : 'all consent checks passed');
  await b.close(); process.exit(fail ? 1 : 0);
})();
