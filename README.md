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

## Netlify credits

Credit-based plan: each production deploy costs 15 credits, Deploy Previews are free, bandwidth 20 credits per GB,
Netlify Forms free. So: work on Deploy Previews and merge into main in one go, not change by change.
`netlify.toml` skips the build when a merge changes nothing the site is built from (tests, README).
One visit weighs about 0.5 MB (first screen) to 4 MB (whole home page scrolled; the two videos load only when reached).

## Confirmation e-mail to guests

After a booking, `netlify/functions/submission-created` sends the guest a confirmation (number, tour, date, sums, next steps, contacts, MST)
from travel@ through Zoho. Netlify runs it by itself after every verified form submission. It is off until the mailbox is set:

1. Zoho: sign in as travel@pronetservicesvn.com → My Account → Security → App Passwords → generate one (name it "site").
2. Netlify: Site configuration → Environment variables → add `MAIL_USER` = `travel@pronetservicesvn.com` and `MAIL_PASS` = that app password
   (`MAIL_HOST` only if the account is on zoho.eu: `smtppro.zoho.eu`).
3. Deploys → Trigger deploy. The build sees the variables and shows the e-mail field on the booking forms.

Function log: Netlify → Logs → Functions → submission-created ("sent" / "failed" with the booking number).
`texts.mjs` next to it is written by build.py from the page texts.

## Checks

Start a local server on the build (`python3 -m http.server 8772 --directory build`), then:

- `node tests/sheet.js` — every tour card opens its window on desktop, iPhone and Android; gallery, Back button, deep links (`#tour-sea`), booking hand-off
- `node tests/regress.js` — 4 languages × 3 widths: no sideways scroll, no broken images, no JS errors, anchors, quick booking
- `node tests/oldlinks.js` — links already on flyers, QR codes and ads (`/ru/#tour-x5`, with `?utm_…` tags) still open the right tour; UTM tags survive
- `node tests/cart.js` — order summary in the quick booking window and on tour pages: totals, the private group minimum, the line sent with the booking
- `node tests/calendar.js` — booking calendar with the browser clock set: 17:00 Vietnam cutoff, wooden boat days (Mon, Wed, Sat), private boat any day, nearest day filled in
- `node tests/booking.js` — booking window on a phone and a computer: featured and other tours, the nearest day after a format change, the bottom bar, the saved draft, the question before closing an unsent booking
- `node tests/rate.mjs` — the `/api/rate` function (dollar rate for "≈ $"), with stubbed sources: normal answer, mirror, nonsense rate, offline
- `node tests/confirm.js` — confirmation after a booking: number shown and sent, the text to keep (order, next steps, contacts, company details), tour pages too
- `node tests/header.js` — phone header at 320–800px, also with wider text (as on iPhone): the menu button stays on the screen
- `node tests/tourbar.js` — tour page on a phone: the bottom bar shows the price, then the total and "Send request" by the form, and steps aside next to the form's own button
- `node tests/gallery.js` — photos: full-screen viewer (tour window and tour pages), counter and arrows on tour pages; a tap made while the page is still loading is replayed
- `node tests/mail.mjs` — the confirmation e-mail: contents in each language, nothing the visitor typed passed on, when nothing is sent
- `node tests/mailform.js` — e-mail field and "save as image"; run it on a normal build and on one made with `MAIL_USER=x MAIL_PASS=y python3 build.py`
- `node tests/perf.js http://localhost:8772/ru/` — FCP / LCP / CLS / KB on a throttled phone
- `node tests/tourpages.js` — all 40 tour pages: no errors, no sideways scroll, images, booking form, links
- `node tests/esim_menu.js` — eSIM window, menu closes when booking opens
- `node tests/bot.js` — chat assistant: answers, hand-off form, phone and desktop layout
- `node tests/typo.js`, `node tests/words.js` — line breaks: hanging short words, buttons on 2 lines, words split across lines

## For AI assistants, cookies, privacy

- `aiready.py` writes `/robots.txt` (AI bots named and allowed), `/llms.txt` (short summary for AI assistants) and `/tours.json` (full catalog: prices, days, programs, booking and cancellation terms, reviews, 4 languages). All from the same data as the pages.
- Reviews (`REVIEWS` in `site2/index.html`) are written into the page at build time, so bots see them; the sea tour page shows them too. A review from another site gets `src: "Tripster", stars: 5`.
- `site2/consent.js`: cookie box. Google Tag Manager starts only after "Accept"; "Cookie settings" in the footer reopens it.
- `privacy.py`: privacy policy, `/<lang>/privacy/`. Every booking form (quick booking, main form, tour pages, chat) sends only with the consent box ticked and sends `consent=yes, <time>`; without it the guest sees the phone and the e-mail.
- Tests: `node tests/consent.js` checks all of this. The older tests run with `node -r ./tests/_consent.js tests/<name>.js` (cookie choice made, consent ticked).
