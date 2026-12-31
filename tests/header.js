// Phone header: the menu button always stays on the screen, also when the text is drawn wider (as on iPhone).
const { chromium } = require('playwright');
const B = process.argv[2] || 'http://localhost:8772';
(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); let fail = 0;
  const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };
  for (const path of ['/ru/', '/fr/', '/ru/tours/nha-trang-bay-boat-tour/'])
    for (const w of [320, 360, 375, 393, 414, 430, 480, 600, 800])
      for (const wide of [false, true]) {
        const p = await b.newPage({ viewport: { width: w, height: 800 }, isMobile: true, hasTouch: true });
        await p.route('**/*', r => r.request().url().startsWith(B) ? r.continue() : r.abort());
        await p.goto(B + path, { waitUntil: 'load' }); await p.waitForTimeout(250);
        if (wide) await p.addStyleTag({ content: 'header.top *{letter-spacing:.6px!important}' });   // text about 8% wider
        await p.waitForTimeout(80);
        const r = await p.evaluate(() => { const g = s => document.querySelector(s).getBoundingClientRect();
          return { vw: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth, burger: g('#burger').right, cta: g('.hdr-cta').width, chat: document.querySelector('.pb-hdr') ? g('.pb-hdr').width : -1 }; });
        ok((w < 360 || r.sw <= r.vw) && r.burger <= Math.min(w, r.vw) - 4 && r.cta > 60 && r.chat > 0, `${path} ${w}px${wide ? ' wide text' : ''}: ${JSON.stringify(r)}`);
        await p.close();
      }
  console.log(fail ? `${fail} header checks failed` : 'all header checks passed');
  await b.close(); process.exit(fail ? 1 : 0);
})();
