// The /api/rate function (netlify/functions/rate.mjs) with stubbed sources: no network needed.
import { pathToFileURL } from 'node:url';
const mod = await import(pathToFileURL(new URL('../netlify/functions/rate.mjs', import.meta.url).pathname).href);
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };
const run = async impl => { globalThis.fetch = impl; const r = await mod.default(); return { j: JSON.parse(await r.text()), cdn: r.headers.get('netlify-cdn-cache-control') }; };
let x = await run(async () => new Response(JSON.stringify({ date: '2026-12-16', usd: { vnd: 26131.5 } })));
ok(x.j.vnd === 26132 && /max-age=43200/.test(x.cdn), 'normal answer kept 12 h: ' + JSON.stringify(x));
x = await run(async u => u.includes('jsdelivr') ? new Response('', { status: 503 }) : new Response(JSON.stringify({ usd: { vnd: 26200 } })));
ok(x.j.vnd === 26200, 'mirror used when the first source is down');
x = await run(async () => new Response(JSON.stringify({ usd: { vnd: 1.13 } })));
ok(x.j.vnd === null && /max-age=600/.test(x.cdn), 'nonsense rate refused, asked again in 10 min');
x = await run(async () => { throw new Error('offline'); });
ok(x.j.vnd === null, 'both sources offline');
ok(mod.config.path === '/api/rate', 'served at /api/rate');
console.log(fail ? `${fail} rate checks failed` : 'all rate checks passed'); process.exit(fail ? 1 : 0);
