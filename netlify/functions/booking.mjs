// POST /api/booking — receives a booking from the Telegram mini app (/booking/)
// and posts it to the owner's Telegram group through the bot.
//
// Netlify environment variables:
//   TELEGRAM_BOT_TOKEN  (required, secret) token of @PronetTravelBookingBot from @BotFather
//   BOOKING_CHAT_ID     (optional) chat that receives bookings; defaults to the "Pronet Travel Test" group
//
// Only requests opened inside Telegram are accepted: the mini app sends Telegram's signed
// initData, which is checked with the bot token, so nobody can post fake bookings from outside.
// Prices are recomputed here; amounts sent by the page are ignored.
import { createHmac, timingSafeEqual } from 'node:crypto';

const DEFAULT_CHAT_ID = '-5378435691';
const MAX_AGE_SECONDS = 24 * 60 * 60;
const PREPAY = 0.3;
const TRIPS = {
  islands: { name: 'Tour 3 đảo: Hòn Mun, Hòn Tằm và làng chài', start: '10:00', adult: 900000, child: 600000, maxPerBooking: 20 }
};

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });

export function checkInitData(initData, botToken, now = Math.floor(Date.now() / 1000)) {
  if (typeof initData !== 'string' || !initData || initData.length > 4096) return null;
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash || !/^[0-9a-f]{64}$/.test(hash)) return null;
  params.delete('hash');
  const dataCheck = [...params.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([k, v]) => k + '=' + v).join('\n');
  const secret = createHmac('sha256', 'WebAppData').update(botToken).digest();
  const expected = createHmac('sha256', secret).update(dataCheck).digest();
  if (!timingSafeEqual(expected, Buffer.from(hash, 'hex'))) return null;
  const authDate = Number(params.get('auth_date'));
  if (!authDate || now - authDate > MAX_AGE_SECONDS) return null;
  let user = null;
  try { user = JSON.parse(params.get('user') || 'null'); } catch (_) {}
  return { user };
}

const clean = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const vnd = n => Math.round(n).toLocaleString('vi-VN') + ' ₫';
const int = v => (Number.isInteger(v) ? v : NaN);

export function buildMessage(b, user) {
  const t = TRIPS[b.trip];
  const total = b.adults * t.adult + b.kids * t.child;
  const [y, m, d] = b.date.split('-').map(Number);
  const tg = user ? [user.username ? '@' + user.username : '', [user.first_name, user.last_name].filter(Boolean).join(' '), 'id ' + user.id].filter(Boolean).join(' · ') : 'không rõ';
  return [
    '🆕 ĐẶT CHỖ MỚI (bản thử)',
    'Mã: ' + b.code,
    'Tour: ' + t.name,
    'Ngày: ' + d + '/' + m + '/' + y + ', khởi hành ' + t.start,
    'Khách: ' + b.adults + ' người lớn' + (b.kids ? ' + ' + b.kids + ' trẻ em' : ''),
    'Tên: ' + b.name,
    'Liên hệ: ' + b.contact,
    'Telegram: ' + tg,
    b.comment ? 'Ghi chú: ' + b.comment : '',
    'Ngôn ngữ khách: ' + (b.lang === 'ru' ? 'tiếng Nga' : 'tiếng Việt'),
    'Tổng: ' + vnd(total) + ' · Cọc 30%: ' + vnd(total * PREPAY) + ' · Trả trên tàu: ' + vnd(total * (1 - PREPAY)),
    '⚠️ Khách bấm "đã thanh toán" — hãy tự kiểm tra tiền cọc trong tài khoản.'
  ].filter(Boolean).join('\n');
}

export function parseBooking(body) {
  const b = body && body.booking;
  if (!b || typeof b !== 'object') return null;
  const out = {
    trip: clean(b.trip, 20), date: clean(b.date, 10), adults: int(b.adults), kids: int(b.kids),
    name: clean(b.name, 80), contact: clean(b.contact, 80), comment: clean(b.comment, 300),
    code: clean(b.code, 20), lang: b.lang === 'ru' ? 'ru' : 'vi'
  };
  const t = TRIPS[out.trip];
  if (!t || !/^\d{4}-\d{2}-\d{2}$/.test(out.date) || !/^PT-\d{4}-\d{4}$/.test(out.code)) return null;
  if (!(out.adults >= 1) || !(out.kids >= 0) || out.adults + out.kids > t.maxPerBooking) return null;
  if (!out.name || !out.contact) return null;
  return out;
}

export default async (req) => {
  if (req.method !== 'POST') return json(405, { ok: false, error: 'method' });
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return json(503, { ok: false, error: 'not_configured' });
  let body;
  try { body = await req.json(); } catch (_) { return json(400, { ok: false, error: 'bad_json' }); }
  const auth = checkInitData(body && body.initData, token);
  if (!auth) return json(401, { ok: false, error: 'not_telegram' });
  const booking = parseBooking(body);
  if (!booking) return json(400, { ok: false, error: 'bad_booking' });
  const chatId = process.env.BOOKING_CHAT_ID || DEFAULT_CHAT_ID;
  const r = await fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text: buildMessage(booking, auth.user), disable_web_page_preview: true })
  }).catch(() => null);
  const res = r ? await r.json().catch(() => null) : null;
  if (!res || !res.ok) return json(502, { ok: false, error: 'telegram', detail: res && res.description ? String(res.description).slice(0, 200) : 'no_response' });
  return json(200, { ok: true });
};

export const config = { path: '/api/booking' };
