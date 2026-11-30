# PRONET Travel — travel.pronetservicesvn.com

Source of the landing page (4 languages: VI, EN, FR, RU).

- `site2/index.html` — single source page with the i18n dictionary
- `build.py` — builds static language pages `/`, `/ru/`, `/en/`, `/fr/`, `/vi/` into `build/` (WebP images, fonts, SEO)
- `grade.py` — shared colour grading for photos

Build: `pip install pillow && python3 build.py`, then deploy the `build/` folder to Netlify (project calm-frangipane-d75ca6).

## Deploy

Netlify builds automatically from the `main` branch (`netlify.toml`: `python3 build.py`, publish `build/`; Pillow from `requirements.txt`).
Changes go through pull requests: each PR gets a Netlify deploy preview link; merge to `main` publishes the site.

## Telegram booking bot (@PronetTravelBookingBot)

- `site2/booking/index.html` — the booking mini app (VI + RU), served at `/booking/`.
- `netlify/functions/booking.mjs` — `POST /api/booking`: checks Telegram's signed initData, recomputes the price and posts the booking to the group.
- `netlify/functions/telegram.mjs` — `POST /api/telegram` webhook: `/book` or `/start` in a chat makes the bot reply with an "Đặt tour / Забронировать" button. `GET /api/telegram-setup` points the bot's webhook at the site that serves it and registers the command list.

Netlify environment variables: `TELEGRAM_BOT_TOKEN` (secret, from @BotFather) and optionally `BOOKING_CHAT_ID` (defaults to the "Pronet Travel Test" group). After changing them, redeploy, then open `/api/telegram-setup` once on the site the bot should use.
