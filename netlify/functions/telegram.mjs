// Telegram bot commands for @PronetTravelBookingBot.
//
//   POST /api/telegram        webhook: Telegram sends chat messages here. On /book or /start the bot
//                             replies with a button that opens the booking mini app.
//   GET  /api/telegram-setup  one-time setup: points the bot's webhook at this site and registers the
//                             command list (VI default, RU for Russian-language Telegram).
//
// Needs the TELEGRAM_BOT_TOKEN environment variable (same as booking.mjs).
import { createHmac, timingSafeEqual } from 'node:crypto';

const BOT_USERNAME = 'PronetTravelBookingBot';
const GROUP_LINK = 'https://t.me/' + BOT_USERNAME + '?startapp';
const COMMANDS = {
  vi: [{ command: 'book', description: 'Đặt tour biển Nha Trang' }, { command: 'start', description: 'Mở nút đặt tour' }],
  ru: [{ command: 'book', description: 'Забронировать морскую прогулку' }, { command: 'start', description: 'Кнопка для брони' }]
};
const TEXT = '🚤 Tour 3 đảo Nha Trang: Hòn Mun, Hòn Tằm, làng chài\nBấm nút bên dưới để xem ngày còn chỗ và đặt tour.\n\n🚤 Три острова Нячанга: Хон Мун, Хон Там, рыбацкая деревня\nНажмите кнопку ниже, чтобы выбрать дату и забронировать.';
const BUTTON = 'Đặt tour / Забронировать';

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });
export const webhookSecret = token => createHmac('sha256', token).update('pronet-webhook').digest('hex');

async function tg(token, method, payload) {
  const r = await fetch('https://api.telegram.org/bot' + token + '/' + method, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload)
  }).catch(() => null);
  const res = r ? await r.json().catch(() => null) : null;
  return res || { ok: false, description: 'no_response' };
}

// "/book", "/book@PronetTravelBookingBot", "/start", "/start something" → true
export function isBookCommand(text) {
  const m = /^\/(book|start)(?:@(\w+))?(?:\s|$)/i.exec(text || '');
  return !!m && (!m[2] || m[2].toLowerCase() === BOT_USERNAME.toLowerCase());
}

export function replyFor(message, appUrl) {
  const isPrivate = message.chat && message.chat.type === 'private';
  // In private chats a web_app button opens the app directly; groups only allow URL buttons,
  // and the t.me ...?startapp link opens the bot's Main Mini App inside the group.
  const button = isPrivate ? { text: BUTTON, web_app: { url: appUrl } } : { text: BUTTON, url: GROUP_LINK };
  return {
    chat_id: message.chat.id,
    text: TEXT,
    reply_markup: { inline_keyboard: [[button]] },
    ...(message.message_thread_id ? { message_thread_id: message.message_thread_id } : {}),
    reply_parameters: { message_id: message.message_id, allow_sending_without_reply: true }
  };
}

async function setup(req, token) {
  const origin = new URL(req.url).origin;
  const hook = await tg(token, 'setWebhook', {
    url: origin + '/api/telegram', secret_token: webhookSecret(token), allowed_updates: ['message'], drop_pending_updates: true
  });
  const cmdVi = await tg(token, 'setMyCommands', { commands: COMMANDS.vi });
  const cmdRu = await tg(token, 'setMyCommands', { commands: COMMANDS.ru, language_code: 'ru' });
  const ok = hook.ok && cmdVi.ok && cmdRu.ok;
  return json(ok ? 200 : 502, {
    ok, webhook: origin + '/api/telegram',
    results: { setWebhook: hook.ok || hook.description, commands_vi: cmdVi.ok || cmdVi.description, commands_ru: cmdRu.ok || cmdRu.description }
  });
}

async function webhook(req, token) {
  const given = Buffer.from(req.headers.get('x-telegram-bot-api-secret-token') || '');
  const want = Buffer.from(webhookSecret(token));
  if (given.length !== want.length || !timingSafeEqual(given, want)) return json(401, { ok: false });
  let update;
  try { update = await req.json(); } catch (_) { return json(200, { ok: true }); }
  const message = update && update.message;
  if (message && message.chat && isBookCommand(message.text)) {
    const appUrl = new URL(req.url).origin + '/booking/';
    await tg(token, 'sendMessage', replyFor(message, appUrl));
  }
  return json(200, { ok: true }); // always 200 so Telegram does not retry
}

export default async (req) => {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return json(503, { ok: false, error: 'not_configured' });
  const path = new URL(req.url).pathname;
  if (path === '/api/telegram-setup' && req.method === 'GET') return setup(req, token);
  if (path === '/api/telegram' && req.method === 'POST') return webhook(req, token);
  return json(405, { ok: false });
};

export const config = { path: ['/api/telegram', '/api/telegram-setup'] };
