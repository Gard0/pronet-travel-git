# Files for AI assistants and search bots, made from the same data as the pages, so they never disagree:
#   /robots.txt  - every bot allowed, AI search and assistant bots named explicitly
#   /tours.json  - machine-readable catalog: prices, child prices, days, times, what is included, booking rules
#   /llms.txt    - short plain-text summary of the site for AI assistants (llmstxt.org format)
import re, json, datetime
import tourpages

LANGS = ['ru', 'en', 'fr', 'vi']
# bots of AI search engines and assistants; all of them are allowed everything (same as "*", named so nobody wonders)
AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User',
           'Google-Extended', 'Applebot-Extended', 'Bingbot', 'DuckAssistBot', 'meta-externalagent', 'MistralAI-User', 'CCBot']
WEEKDAY = {   # 0 = Sunday, as in the page script
    'ru': ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'],
    'en': ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    'fr': ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
    'vi': ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'],
}
VIP_ANY = {'ru': 'VIP-лодка — в любой день.', 'en': 'VIP boat: any day.', 'fr': 'Bateau VIP : tous les jours.', 'vi': 'Thuyền VIP: mọi ngày.'}
ORDER = ['sea', 'cove', 'honmun', 'x5', 'x6', 'x2', 'x1', 'x7', 'x3', 'x4']


def schedule(src):
    """Weekdays of the shared group tours that do not run every day: {'sea': [1, 3, 6]}."""
    blk = re.search(r'var SCHEDULE = \{([^}]*)\}', src).group(1)
    return {k: [int(x) for x in v.split(',')] for k, v in re.findall(r'(\w+): \[([\d, ]+)\]', blk)}


def days_text(tid, lang, d, sched):
    """'The shared group runs on Monday, Wednesday, Saturday. VIP boat: any day.' or '' for tours that go any day."""
    if tid not in sched: return ''
    t = d['cal.days'] + ' ' + ', '.join(WEEKDAY[lang][w] for w in sched[tid]) + '.'
    return t + (' ' + VIP_ANY[lang] if tid in tourpages.PRIVATE and tourpages.PRIVATE[tid].get('boat') else '')


def terms(tid, lang, d, sched):
    """Short booking terms shown on the tour page (people and bots read the same text)."""
    return [x for x in [days_text(tid, lang, d, sched), d['cal.cutoff'], d['q.cash'], d['terms.cancel']] if x]


def catalog(src, D, data, base, faq, reviews=()):
    sched = schedule(src)
    co = json.loads('{' + re.sub(r'(^|,\s*)(\w+):', r'\1"\2":', re.search(r'var CO = \{(.*?)\};', src, re.S).group(1).strip()) + '}')
    tours = []
    for tid in ORDER:
        t = data['TS'][tid]; pv = tourpages.PRIVATE.get(tid)
        item = {
            'id': tid,
            'url': {l: '%s/%s/tours/%s/' % (base, l, tourpages.SLUG[tid]) for l in LANGS},
            'price_adult_vnd': data['PRICE'][tid],
            'price_child_vnd': data['KID'].get(tid, data['PRICE'][tid]),
            'shared_group_weekdays': [WEEKDAY['en'][w] for w in sched[tid]] if tid in sched else 'any day',
            'images': [base + p.replace('|fit', '').replace('.jpg', '.webp') for p in t['img'] if '.jpg' in p][:4],
            'text': {},
        }
        if pv:
            item['private_option'] = pv['en']
        if tid == 'sea' and reviews:   # the Telegram group reviews are all about this tour
            item['reviews'] = review_list(reviews)
        for l in LANGS:
            d = D[l]; c = tourpages.content(data, tid, l, d)
            item['text'][l] = {
                'name': d[t['title']], 'summary': d[t['lead']], 'price': d[t['price']] + ' · ' + d[t['pp']],
                'when_where': [d[k] for k in t['facts']],
                'program': ['%s %s' % (a, b) if a else b for a, b in c['prog']],
                'included': [x for x in c['incl'] if x], 'not_included': [x for x in c['extra'] if x],
                'good_to_know': c['note'], 'booking_terms': terms(tid, l, d, sched),
            }
            if pv: item['text'][l]['private_option'] = d[pv['offer']]
        tours.append(item)
    return {
        'about': 'PRONET Travel, a local tour desk in Nha Trang, Vietnam. Prices are final, in Vietnamese dong (VND), per person unless stated.',
        'updated': datetime.date.today().isoformat(),
        'agency': {'name': 'PRONET Travel', 'legal_name': co['name'], 'tax_id_vn': co['mst'], 'address': co['addr'], 'website': base + '/',
                   'telegram': co['tgUrl'], 'zalo': co['zaloUrl'], 'phone': '+84389935306'},
        'booking': {
            'how': 'Fill in the booking form on the tour page (date, adults, children, name, phone or Telegram/Zalo), or write on Telegram or Zalo. '
                   'The booking is a request: our manager confirms it on Telegram, Zalo or by phone.',
            'payment': 'Cash on the day of the tour, no prepayment. No online payment (on purpose: many guests have no card for it).',
            'cancellation': D['en']['terms.cancel'],
            'earliest_date': 'Tomorrow if the request is sent before 17:00 Vietnam time (UTC+7), otherwise the day after tomorrow.',
            'bookable_ahead_days': 183,
            'currency': 'VND',
        },
        'reviews_source': 'Our Telegram group https://t.me/Boat_nhatrang (over 600 members) and Tripster. Written in Russian; the other languages are our translations.',
        'faq': {l: [{'q': f['q'].get(l, f['q']['ru']), 'a': f['a'].get(l, f['a']['ru'])} for f in faq] for l in LANGS},
        'tours': tours,
    }


def review_list(reviews):
    month = {'January': '01', 'February': '02', 'March': '03', 'April': '04', 'May': '05', 'June': '06', 'July': '07', 'August': '08',
             'September': '09', 'October': '10', 'November': '11', 'December': '12'}
    out = []
    for r in reviews:
        m, y = r['d']['en'].split()
        out.append({'author': r['n']['en'], 'date': '%s-%s' % (y, month[m]), 'source': r.get('src', 'Telegram group'), **({'stars': r['stars']} if r.get('stars') else {}), 'original_language': 'ru', 'text': {l: r['t'].get(l, r['t']['ru']) for l in LANGS}})
    return out


def llms(cat, base):
    en = lambda it: it['text']['en']
    out = ['# PRONET Travel — Nha Trang tours', '',
           '> Local tour desk in Nha Trang, Vietnam: island boat tours with snorkelling, Ganh Nhay Secret Cove, Hon Tam mud baths, '
           'VinWonders tickets and a Thailand tour. Final prices in VND, booking without prepayment, cash on the day.', '',
           'Site languages: English %s/en/, Russian %s/ru/, French %s/fr/, Vietnamese %s/vi/.' % (base, base, base, base),
           'Full machine-readable catalog (all prices, days, programs, in 4 languages): %s/tours.json' % base, '',
           '## How to book', '',
           '- %s' % cat['booking']['how'], '- %s' % cat['booking']['payment'], '- Cancellation: %s' % cat['booking']['cancellation'], '- Earliest date: %s' % cat['booking']['earliest_date'],
           '- Telegram: %s · Zalo / phone: %s' % (cat['agency']['telegram'], cat['agency']['phone']), '',
           '## Tours', '']
    for it in cat['tours']:
        t = en(it)
        kid = '' if it['price_child_vnd'] == it['price_adult_vnd'] else ', child %s VND' % format(it['price_child_vnd'], ',')
        days = '' if it['shared_group_weekdays'] == 'any day' else ' Shared group: %s.' % ', '.join(it['shared_group_weekdays'])
        out.append('- [%s](%s): adult %s VND%s. %s. %s.%s' % (t['name'], it['url']['en'], format(it['price_adult_vnd'], ','), kid,
                                                               t['summary'].rstrip('.'), '; '.join(t['when_where']), days))
    sea = next((t for t in cat['tours'] if t.get('reviews')), None)
    if sea:
        out += ['', '## What guests say about the sea tour', '', '%s' % cat['reviews_source'], '']
        out += ['- %s (%s, %s%s): %s' % (r['author'], r['date'], r['source'], ', %d/5' % r['stars'] if r.get('stars') else '', r['text']['en']) for r in sea['reviews']]
    out += ['', '## Questions travellers ask', '']
    for f in cat['faq']['en']:
        out.append('- **%s** %s' % (f['q'], f['a']))
    a = cat['agency']
    out += ['', '## Company', '', '- %s, tax ID (MST) %s' % (a['legal_name'], a['tax_id_vn']), '- %s' % a['address'], '']
    return '\n'.join(out)


def robots(base):
    named = ''.join('User-agent: %s\nAllow: /\n\n' % b for b in AI_BOTS)
    return ('# AI assistants and search bots are welcome. A summary for them: %s/llms.txt, full catalog: %s/tours.json\n\n'
            'User-agent: *\nAllow: /\n\n%sSitemap: %s/sitemap.xml\n' % (base, base, named, base))
