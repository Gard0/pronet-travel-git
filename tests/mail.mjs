// The confirmation e-mail (netlify/functions/submission-created): what goes in, and when nothing is sent. No mailbox needed.
import { pathToFileURL } from 'node:url';
const mod = await import(pathToFileURL(new URL('../netlify/functions/submission-created/submission-created.mjs', import.meta.url).pathname).href);
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };
const d = { order: 'PT-1221-681', email: 'guest@example.com', lang: 'ru', tour: 'Sea tour (Nha Trang islands), 900,000 VND', date: '2026-12-23',
  total: 'adults 2 x 900,000 = 1,800,000 + children 1 x 900,000 = 900,000 | TOTAL 2,700,000 VND', contact: '+84 1', name: 'Миша <script>' };
let m = mod.buildMail(d), txt = m.text.replace(/\u00a0/g, ' ');
ok(m.to === 'guest@example.com' && m.subject === 'Заявка № PT-1221-681 принята — PRONET Travel', 'to and subject: ' + m.subject);
for (const part of ['Тур: Залив Нячанга за один день', 'Дата: Среда, 23 декабря', 'Взрослые 2 × 900 000 ₫ = 1 800 000 ₫', 'Дети 1 × 900 000 ₫', 'Итого: 2 700 000 ₫',
  'Что дальше:', '@Boat_nhatrang', 'CÔNG TY TNHH PRONET SERVICES', '4202052054', 'удалите'])
  ok(txt.includes(part), 'text has "' + part + '"');
ok(!m.text.includes('Миша') && !m.html.includes('<script'), 'nothing the visitor typed goes into the e-mail');
m = mod.buildMail({ ...d, lang: 'fr', tour: 'Hon Mun, fishing village & Hon Tam mud baths, 960,000 VND adult / 670,000 VND child', total: 'VIP 4 x 1,250,000 = 5,000,000 | TOTAL 5,000,000 VND' });
ok(/^Demande n° PT-1221-681 reçue/.test(m.subject) && m.text.replace(/\u00a0/g, ' ').includes('VIP 4 × 1 250 000 ₫ = 5 000 000 ₫'), 'French, VIP group');
m = mod.buildMail({ ...d, lang: 'xx', total: 'VIP boat 7,000,000 + tickets 3 x 200,000 = 600,000 | TOTAL 7,600,000 VND' });
ok(m.subject.startsWith('Booking No.') && m.text.replace(/\u00a0/g, ' ').includes('Total: 7,600,000') && m.text.includes('whole boat: 7,000,000') && m.text.replace(/\u00a0/g, ' ').includes('Tickets (from the 2nd adult) 3 × 200,000 ₫ = 600,000'), 'unknown language falls back to English; VIP boat with tickets');
ok(mod.buildMail({ ...d, email: '', contact: 'me@mail.ru' }).to === 'me@mail.ru', 'an e-mail typed as the contact is used');
for (const [k, v] of [['email', ''], ['email', 'not-an-email'], ['email', 'a@b.c'], ['email', 'x@y.com, z@w.com'], ['order', ''], ['order', 'PT-1-1']])
  ok(mod.buildMail({ ...d, [k]: v }) === null, 'nothing sent with ' + k + '="' + v + '"');
const call = async (body) => (await mod.default(new Request('http://x/', { method: 'POST', body: JSON.stringify(body) }))).text();
delete process.env.MAIL_USER; delete process.env.MAIL_PASS;
ok(await call({ payload: { form_name: 'contact', data: d } }) === 'off', 'without the mailbox settings nothing is sent');
ok(await call({ payload: { form_name: 'other', data: d } }) === 'other form', 'other forms are ignored');
ok(await call({ payload: { form_name: 'contact', data: { ...d, order: '' } } }) === 'nothing to send', 'chat and full form (no number) are ignored');
console.log(fail ? `${fail} mail checks failed` : 'all mail checks passed'); process.exit(fail ? 1 : 0);
