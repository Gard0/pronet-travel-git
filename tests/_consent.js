// Preload for the older tests (node -r ./_consent.js test.js): they check other things, so here the cookie choice is already made
// ("Decline", no banner over the page) and the privacy consent box is ticked just before a form is sent.
// consent.js (the new test) runs WITHOUT this preload and checks the real behaviour.
const pw = require('playwright');
const INIT = () => {
  try { if (!localStorage.getItem('pt_consent')) localStorage.setItem('pt_consent', 'no'); } catch (e) {}
  addEventListener('submit', e => { const b = e.target.querySelector && e.target.querySelector('.pc-box'); if (b) b.checked = true; }, true);
};
const launch = pw.chromium.launch.bind(pw.chromium);
pw.chromium.launch = async (...a) => {
  const b = await launch(...a), nc = b.newContext.bind(b), np = b.newPage.bind(b);
  b.newContext = async (...o) => { const c = await nc(...o); await c.addInitScript(INIT); return c; };
  b.newPage = async (...o) => { const p = await np(...o); await p.addInitScript(INIT); return p; };
  return b;
};
