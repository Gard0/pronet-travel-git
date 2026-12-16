// Links already printed on flyers and QR codes, or used in ads, must keep working.
// Old format: /ru/#tour-x5 (optionally with ?utm_... tags). New format: /ru/tours/<slug>/.
// Checks: the right tour opens, the address becomes the clean one, UTM tags survive every rewrite.
const { chromium } = require('playwright');
const BASE = process.argv[2] || 'http://localhost:8772';
const Q = '?utm_source=qr&utm_campaign=flyer';
const CASES = [
  // [link, expected address after load, expected open window: tour title fragment | 'esim' | '']
  ['/ru/#tour-x5', '/ru/tours/hon-mun-hon-tam-mud-baths/', 'Хон Мун'],
  ['/ru/' + Q + '#tour-x5', '/ru/tours/hon-mun-hon-tam-mud-baths/' + Q, 'Хон Мун'],
  ['/#tour-honmun', '/en/tours/hon-mun-fishing-village-bai-tranh/', 'Hon Mun'],
  ['/' + Q + '#tour-sea', '/en/tours/nha-trang-bay-boat-tour/' + Q, 'Nha Trang'],
  ['/fr/#tour-x7', '/fr/tours/mini-beach-hon-tam-super-vip/', 'Mini Beach'],
  ['/vi/' + Q + '#tour-x1', '/vi/tours/bai-tranh-coral-bay/' + Q, 'Bãi Tranh'],
  ['/ru/' + Q + '#esim', '/ru/' + Q + '#esim', 'esim'],
  ['/ru/' + Q + '#tours', '/ru/' + Q + '#tours', ''],
  ['/ru/tours/hon-mun-hon-tam-mud-baths/' + Q, '/ru/tours/hon-mun-hon-tam-mud-baths/' + Q, ''],
  ['/ru/#tour-zzz', '/ru/#tour-zzz', ''],
  // printed business card (Dec 2026): me-qr.com/awktmeo4 and me-qr.com/i7sak9cq send people here, no tags
  ['/ru/tours/nha-trang-bay-boat-tour/', '/ru/tours/nha-trang-bay-boat-tour/', ''],
  ['/ru/tours/hon-mun-hon-tam-mud-baths/', '/ru/tours/hon-mun-hon-tam-mud-baths/', ''],
];
(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); let fail = 0;
  const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };
  for (const [link, want, win] of CASES) {
    const p = await b.newPage({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true }), errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.route('**/*', r => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
    await p.goto(BASE + link, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(600);
    const st = await p.evaluate(() => {
      const d = document.getElementById('det'), e = document.getElementById('esim-modal');
      return { url: location.pathname + location.search + location.hash,
        open: d && !d.hidden ? document.getElementById('d-title').textContent : e && !e.hidden ? 'esim' : '' };
    });
    ok(st.url === want, `${link}: address ${st.url}, want ${want}`);
    ok(win ? st.open.indexOf(win) >= 0 : !st.open, `${link}: window "${st.open}", want "${win}"`);
    if (st.open && st.open !== 'esim') {
      await p.click('#det button[data-dclose]'); await p.waitForTimeout(300);
      const home = await p.evaluate(() => location.pathname + location.search);
      ok(home === want.replace(/tours\/[^/]+\//, ''), `${link}: after close ${home}`);
    }
    ok(!errs.length, `${link}: errors ${errs.join(' | ')}`);
    await p.close();
  }
  console.log(fail ? `${fail} checks failed` : `all ${CASES.length} old links ok`);
  await b.close(); process.exit(fail ? 1 : 0);
})();
