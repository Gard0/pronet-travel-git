# PRONET Travel — travel.pronetservicesvn.com

Source of the landing page (4 languages: VI, EN, FR, RU).

- `site2/index.html` — single source page with the i18n dictionary
- `build.py` — builds static language pages `/`, `/ru/`, `/en/`, `/fr/`, `/vi/` into `build/` (WebP images, fonts, SEO)
- `grade.py` — shared colour grading for photos
- `tourpages.py` — one page per tour and language (`/ru/tours/<slug>/` …), built from the same data as the tour window on the main page
- `bot.py`, `site2/bot.js` — chat assistant on every page (RU, EN, FR, VI): answers from the page's own prices, programmes and FAQ; other questions go to the Netlify form `contact` with source "Chat bot"

Build: `pip install pillow && python3 build.py`, then deploy the `build/` folder to Netlify (project calm-frangipane-d75ca6).

## Deploy

Netlify builds automatically from the `main` branch (`netlify.toml`: `python3 build.py`, publish `build/`; Pillow from `requirements.txt`).
Changes go through pull requests: each PR gets a Netlify deploy preview link; merge to `main` publishes the site.

## Telegram booking bot (@PronetTravelBookingBot)

- `site2/booking/index.html` — the booking mini app (VI + RU), served at `/booking/`.
- `netlify/functions/booking.mjs` — `POST /api/booking`: checks Telegram's signed initData, recomputes the price and posts the booking to the group.
- `netlify/functions/telegram.mjs` — `POST /api/telegram` webhook: `/book` or `/start` in a chat makes the bot reply with an "Đặt tour / Забронировать" button. `GET /api/telegram-setup` points the bot's webhook at the site that serves it and registers the command list.

Netlify environment variables: `TELEGRAM_BOT_TOKEN` (secret, from @BotFather) and optionally `BOOKING_CHAT_ID` (defaults to the "Pronet Travel Test" group). After changing them, redeploy, then open `/api/telegram-setup` once on the site the bot should use.

## Checks

Start a local server on the build (`python3 -m http.server 8772 --directory build`), then:

- `node tests/sheet.js` — every tour card opens its window on desktop, iPhone and Android; gallery, Back button, deep links (`#tour-sea`), booking hand-off
- `node tests/regress.js` — 4 languages × 3 widths: no sideways scroll, no broken images, no JS errors, anchors, quick booking
- `node tests/oldlinks.js` — links already on flyers, QR codes and ads (`/ru/#tour-x5`, with `?utm_…` tags) still open the right tour; UTM tags survive
- `node tests/cart.js` — order summary in the quick booking window and on tour pages: totals, the private group minimum, the line sent with the booking
- `node tests/calendar.js` — booking calendar with the browser clock set: 17:00 Vietnam cutoff, wooden boat days (Mon, Wed, Sat), private boat any day, nearest day filled in
- `node tests/booking.js` — booking window on a phone and a computer: featured and other tours, the nearest day after a format change, the bottom bar, the saved draft, the question before closing an unsent booking
- `node tests/rate.mjs` — the `/api/rate` function (dollar rate for "≈ $"), with stubbed sources: normal answer, mirror, nonsense rate, offline
- `node tests/perf.js http://localhost:8772/ru/` — FCP / LCP / CLS / KB on a throttled phone
- `node tests/tourpages.js` — all 40 tour pages: no errors, no sideways scroll, images, booking form, links
- `node tests/esim_menu.js` — eSIM window, menu closes when booking opens
- `node tests/bot.js` — chat assistant: answers, hand-off form, phone and desktop layout
- `node tests/typo.js`, `node tests/words.js` — line breaks: hanging short words, buttons on 2 lines, words split across lines
