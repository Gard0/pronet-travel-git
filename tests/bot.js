// Chat assistant: opens on the home and tour pages in 4 languages, answers from the site's data,
// hands unknown questions to the Netlify form, fits the screen, no JS errors.
const { chromium } = require('playwright');
const BASE = process.argv[2] || 'http://localhost:8772', SHOT = process.env.SHOT;
const Q = {
  ru: [['Сколько стоит?', '900'], ['Гань Няй', '1 050 000'], ['где сбор', '358'], ['есть трансфер из отеля?', '50 000'], ['цены для детей', '70%'], ['меня укачивает', 'горизонт'], ['что взять с собой', 'Полотенце'], ['можно вернуть предоплату?', 'FORM'], ['asdfgh', 'FORM']],
  en: [['How much is VinWonders?', '1,850,000'], ['Where do we meet?', '358'], ['Do you have eSIM?', '185,000'], ['Can I get a refund?', 'FORM'], ['will it rain?', 'weather'], ['hon mun', 'LIST'], ['phone number', '389 935 306']],
  fr: [['Combien ça coûte ?', 'LIST'], ['mal de mer', 'horizon'], ['Crique secrète', '1 050 000'], ['prise en charge à l’hôtel', '50 000']],
  vi: [['Giá bao nhiêu?', 'LIST'], ['tour Gành Nhảy', '1.050.000'], ['tôi muốn mua vé VinWonders', '1.850.000'], ['trẻ em tính sao', '70%'], ['cần mang theo gì', 'Khăn tắm'], ['văn phòng ở đâu', 'Phước Long'], ['Сколько стоит морской тур', '900 000']],
};
const flat = s => s.replace(/ /g, ' ');
(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); let fail = 0, n = 0;
  const ok = (c, m) => { n++; if (!c) { fail++; console.log('FAIL', m); } };
  for (const lang of Object.keys(Q)) for (const [w, h, mob] of [[320, 640, true], [393, 852, true], [1280, 860, false]]) for (const path of ['', 'tours/ganh-nhay-secret-cove/']) {
    const tag = `${lang}@${w}/${path}`;
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: mob, hasTouch: mob });
    const p = await ctx.newPage(), errs = []; let posted = null;
    p.on('pageerror', e => errs.push(e.message));
    await p.route(/googletagmanager|google-analytics/, r => r.abort());
    await p.route('**/*', r => { if (r.request().method() === 'POST') { posted = r.request().postData(); return r.fulfill({ status: 200, body: 'ok' }); } return r.fallback(); });
    await p.goto(`${BASE}/${lang}/${path}`, { waitUntil: 'load' });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), tag + ' sideways scroll');
    const bar = await p.evaluate(() => { const r = [...document.querySelectorAll('header .bar > *, header .right > *')].filter(e => e.offsetWidth && getComputedStyle(e).position !== 'fixed').map(e => e.getBoundingClientRect()); return r.every(x => x.right <= innerWidth + 1 && x.left >= -1) && document.querySelector('.logo').getBoundingClientRect().right <= document.querySelector('.right').getBoundingClientRect().left + 1; });
    ok(bar, tag + ' header overlap');
    await p.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }));
    const y = await p.evaluate(() => scrollY);
    if (SHOT && lang === 'ru') await p.screenshot({ path: `${SHOT}/closed-${w}-${path ? 'tour' : 'home'}.png` });
    await p.click(mob ? '.pb-hdr' : '.pb-fab');
    await p.waitForSelector('.pb-c button');
    if (SHOT && (lang === 'ru' || lang === 'vi')) await p.screenshot({ path: `${SHOT}/open-${lang}-${w}-${path ? 'tour' : 'home'}.png` });
    for (const [q, want] of Q[lang]) {
      const before = await p.evaluate(() => document.querySelector('.pb-log').children.length);
      await p.fill('.pb-in input', q); await p.press('.pb-in input', 'Enter');
      await p.waitForFunction(k => document.querySelector('.pb-log').children.length > k + 1, before);
      const got = await p.evaluate(k => { const c = [...document.querySelector('.pb-log').children].slice(k + 1); return { t: c.map(x => x.innerText).join('\n'), f: c.some(x => x.matches('form')), l: c.some(x => x.matches('.list')) }; }, before);
      ok(want === 'FORM' ? got.f : want === 'LIST' ? got.l : flat(got.t).includes(want), `${tag} "${q}" -> ${flat(got.t).slice(0, 120)}`);
      if (SHOT && w === 393 && !path && /Гань|предоплат/.test(q)) await p.screenshot({ path: `${SHOT}/chat-${/Гань/.test(q) ? 'tour' : 'form'}.png` });
    }
    await p.evaluate(() => [...document.querySelectorAll('.pb-c')][0].lastChild.click());
    const f = p.locator('.pb-f').last();
    await f.locator('button').click(); ok(posted === null && (await f.locator('p').innerText()).length > 3, tag + ' empty form is refused');
    await f.locator('input').nth(0).fill('<b>Test</b>'); await f.locator('input').nth(1).fill('@test'); await f.locator('textarea').fill('A & B?');
    await f.locator('button').click(); await p.waitForTimeout(150);
    const v = new URLSearchParams(posted || ''); ok(v.get('form-name') === 'contact' && v.get('contact') === '@test' && v.get('message') === 'A & B?' && /^Chat bot/.test(v.get('source')), tag + ' form post ' + posted);
    await p.keyboard.press('Escape'); if (await p.locator('.pb').isVisible()) await p.click('.pb-x');
    ok(!(await p.locator('.pb').isVisible()) && Math.abs(await p.evaluate(() => scrollY) - y) < 2, tag + ' closes and keeps the scroll position');
    ok(!errs.length, tag + ' ' + errs.join(' | ')); await ctx.close();
  }
  await b.close(); console.log(fail ? fail + ' failed of ' + n : 'bot: all ' + n + ' checks passed'); process.exit(fail ? 1 : 0);
})();
