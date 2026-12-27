# Data for the chat assistant (site2/bot.js): one JSON file per language, /bot/<lang>.json.
# Prices, programmes and FAQ answers come from site2/index.html, so the bot never disagrees with the page.
import re
import tourpages

TOURS = ['sea', 'cove', 'honmun', 'x5', 'x6', 'x2', 'x1', 'x7', 'x3', 'x4']
# words that point to a tour; matched at the start of a word, without accents and in lower case
TOUR_KEYS = {
    'sea': ['3 dao', 'ba dao', 'three island', '3 island', 'three-island', 'три остров', 'трем остров', '3 остров', 'trois iles', '3 iles', 'sea tour', 'boat tour', 'морской тур', 'морская', 'tour bien', 'en mer'],
    'cove': ['ganh nhay', 'secret cove', 'cove', 'бухт', 'гань', 'crique', 'bbq', 'барбекю', 'barbecue', 'wild beach'],
    'honmun': ['bai tranh', 'бай транх', 'lang chai', 'fishing village', 'рыбацк', 'village de pech'],
    'x5': ['hon mun tam bun', 'hon mun hon tam', 'хон мун и хон там', 'хон мун и гряз', 'hon mun and hon tam', 'hon mun et hon tam'],
    'x6': ['mini beach', 'mini-beach', 'мини-пляж', 'мини пляж'],
    'x2': ['hon tam', 'хон там', 'tam bun', 'mud bath', 'mud', 'гряз', 'bains de boue', 'boue'],
    'x1': ['san ho', 'coral bay', 'кораллов', 'baie de corail', 'deluxe', 'делюкс'],
    'x7': ['super vip', 'супер vip', 'супер вип'],
    'x3': ['vinwonders', 'vin wonders', 'vinpearl', 'винвондерс', 'винперл', 'вин вондерс'],
    'x4': ['thai lan', 'thailand', 'таиланд', 'тайланд', 'thailande', 'bangkok', 'бангкок'],
}
# index in the page's FAQ -> words
FAQ_KEYS = {
    2: ['bao lau', 'may tieng', 'keo dai', 'how long', 'duration', 'сколько длит', 'сколько часов', 'длительн', 'продолжительн', 'combien de temps', 'duree'],
    3: ['o dau', 'diem hen', 'tap trung', 'where', 'meeting point', 'meet', 'pier', 'port', 'где', 'место сбора', 'сбор', 'причал', 'порт', 'ou est', 'rendez-vous', 'embarcadere', 'ben tau', 'cang'],
    4: ['mang theo', 'mang gi', 'chuan bi', 'bring', 'wear', 'pack', 'взять', 'с собой', 'одеть', 'надеть', 'emporter', 'apporter'],
    5: ['say song', 'say tau', 'seasick', 'sea sick', 'motion sick', 'укачива', 'морская болезнь', 'mal de mer'],
    6: ['snorkel', 'lan bien', 'lan ngam', 'lan ong', 'sup', 'снорк', 'маск', 'сап', 'paddle', 'included', 'include', 'bao gom', 'входит', 'включен', 'inclus', 'compris'],
    7: ['thoi tiet', 'troi mua', 'co mua', 'song lon', 'weather', 'rain', 'storm', 'погод', 'дожд', 'шторм', 'meteo', 'pluie', 'tempete', 'thay doi lich'],
}
UI = {
    'title': {'ru': 'Помощник PRONET Travel', 'en': 'PRONET Travel assistant', 'fr': 'Assistant PRONET Travel', 'vi': 'Trợ lý PRONET Travel'},
    'sub': {'ru': 'Автоответчик · менеджер ответит лично', 'en': 'Automatic replies · a manager can follow up', 'fr': 'Réponses automatiques · un conseiller peut vous répondre', 'vi': 'Trả lời tự động · nhân viên sẽ hỗ trợ thêm'},
    'close': {'ru': 'Закрыть чат', 'en': 'Close chat', 'fr': 'Fermer le chat', 'vi': 'Đóng khung chat'},
    'ph': {'ru': 'Напишите вопрос…', 'en': 'Type your question…', 'fr': 'Écrivez votre question…', 'vi': 'Nhập câu hỏi…'},
    'send': {'ru': 'Отправить', 'en': 'Send', 'fr': 'Envoyer', 'vi': 'Gửi'},
    'hello': {'ru': 'Здравствуйте! Я автоматический помощник PRONET Travel. Расскажу о турах, ценах и месте сбора, а если не знаю ответа — передам вопрос менеджеру.',
              'en': 'Hello! I am the automatic assistant of PRONET Travel. I can tell you about tours, prices and the meeting point, and pass anything else to our manager.',
              'fr': 'Bonjour ! Je suis l’assistant automatique de PRONET Travel. Je vous renseigne sur les excursions, les prix et le point de rendez-vous, et je transmets le reste à notre équipe.',
              'vi': 'Xin chào! Tôi là trợ lý tự động của PRONET Travel. Tôi trả lời về tour, giá và điểm hẹn; câu nào chưa rõ tôi sẽ chuyển cho nhân viên.'},
    'c.tours': {'ru': 'Туры и цены', 'en': 'Tours and prices', 'fr': 'Excursions et prix', 'vi': 'Tour và giá'},
    'c.meet': {'ru': 'Где сбор?', 'en': 'Where to meet?', 'fr': 'Point de rendez-vous', 'vi': 'Điểm hẹn ở đâu?'},
    'c.pickup': {'ru': 'Трансфер из отеля', 'en': 'Hotel pickup', 'fr': 'Transfert depuis l’hôtel', 'vi': 'Đón tại khách sạn'},
    'c.kids': {'ru': 'Цены для детей', 'en': 'Children’s prices', 'fr': 'Tarifs enfants', 'vi': 'Giá trẻ em'},
    'c.book': {'ru': 'Забронировать', 'en': 'Book a tour', 'fr': 'Réserver', 'vi': 'Đặt tour'},
    'c.human': {'ru': 'Написать менеджеру', 'en': 'Contact a manager', 'fr': 'Contacter l’équipe', 'vi': 'Gặp nhân viên'},
    'tours': {'ru': 'Выберите тур, и я покажу подробности:', 'en': 'Choose a tour to see the details:', 'fr': 'Choisissez une excursion pour voir les détails :', 'vi': 'Chọn một tour để xem chi tiết:'},
    'incl': {'ru': 'Включено', 'en': 'Included', 'fr': 'Inclus', 'vi': 'Đã bao gồm'},
    'more': {'ru': 'Страница тура', 'en': 'Tour page', 'fr': 'Page de l’excursion', 'vi': 'Trang tour'},
    'pickup': {'ru': 'Туры на скоростном катере (Хон Мун, Хон Там, Бай Транх, Мини-пляж): трансфер из отеля включён.\nТайная бухта Гань Няй: автобус от офиса Pronet, трансфер из отеля +50 000 ₫.\nМорской тур по трём островам: гости приезжают в порт сами.',
               'en': 'Speedboat tours (Hon Mun, Hon Tam, Bai Tranh, Mini Beach): hotel pickup is included.\nGanh Nhay Secret Cove: bus from the Pronet office, hotel pickup +50,000 ₫.\nThree-island sea tour: guests come to the port on their own.',
               'fr': 'Excursions en bateau rapide (Hon Mun, Hon Tam, Bai Tranh, Mini Beach) : prise en charge à l’hôtel incluse.\nCrique de Ganh Nhay : bus depuis le bureau Pronet, prise en charge à l’hôtel +50 000 ₫.\nExcursion en mer, trois îles : rendez-vous directement au port.',
               'vi': 'Các tour cano (Hòn Mun, Hòn Tằm, Bãi Tranh, Mini Beach): đã gồm đưa đón khách sạn.\nGành Nhảy: xe buýt từ văn phòng Pronet, đón tại khách sạn +50.000 ₫.\nTour biển 3 đảo: khách tự đến cảng.'},
    'kids.tail': {'ru': 'Детская цена указана в карточке каждого тура. Для морского тура по трём островам и Гань Няй уточните детскую цену у менеджера.',
                  'en': 'The child price is shown on each tour card. For the three-island sea tour and Ganh Nhay, please check the child price with our manager.',
                  'fr': 'Le tarif enfant figure sur chaque fiche. Pour l’excursion des trois îles et Ganh Nhay, demandez le tarif enfant à notre équipe.',
                  'vi': 'Giá trẻ em có trên thẻ từng tour. Riêng tour biển 3 đảo và Gành Nhảy, vui lòng hỏi nhân viên về giá trẻ em.'},
    'contact': {'ru': 'Телефон и Zalo: +84 389 935 306\nОфис: Lô 57, đường A3, KĐT VCN Phước Long 2, Nam Nha Trang', 'en': 'Phone and Zalo: +84 389 935 306\nOffice: Lô 57, đường A3, KĐT VCN Phước Long 2, Nam Nha Trang',
                'fr': 'Téléphone et Zalo : +84 389 935 306\nBureau : Lô 57, đường A3, KĐT VCN Phước Long 2, Nam Nha Trang', 'vi': 'Điện thoại và Zalo: +84 389 935 306\nVăn phòng: Lô 57, đường A3, KĐT VCN Phước Long 2, Nam Nha Trang'},
    'handoff': {'ru': 'На этот вопрос лучше ответит менеджер. Оставьте имя и контакт, и мы передадим ваш вопрос.', 'en': 'Our manager can answer this best. Leave your name and contact, and we will pass on your question.',
                'fr': 'Notre équipe vous répondra mieux. Laissez votre nom et un contact, nous transmettrons votre question.', 'vi': 'Câu này nhân viên sẽ trả lời chính xác hơn. Bạn để lại tên và liên hệ, chúng tôi sẽ chuyển câu hỏi.'},
    'bookform': {'ru': 'Оставьте имя и контакт, напишите тур, дату и число гостей. Бронь подтверждает менеджер.', 'en': 'Leave your name and contact, with the tour, date and number of guests. A manager confirms the booking.',
                 'fr': 'Laissez votre nom et un contact, avec l’excursion, la date et le nombre de personnes. Un conseiller confirme la réservation.', 'vi': 'Bạn để lại tên, liên hệ, tour, ngày đi và số khách. Nhân viên sẽ xác nhận chỗ.'},
    'f.q': {'ru': 'Ваш вопрос или тур, дата, число гостей', 'en': 'Your question, or tour, date and guests', 'fr': 'Votre question, ou excursion, date et personnes', 'vi': 'Câu hỏi, hoặc tour, ngày đi, số khách'},
    'f.send': {'ru': 'Передать менеджеру', 'en': 'Send to the manager', 'fr': 'Transmettre', 'vi': 'Gửi nhân viên'},
    'f.sent': {'ru': 'Спасибо! Вопрос передан. Можно написать и напрямую:', 'en': 'Thank you! Your question has been sent. You can also message us directly:', 'fr': 'Merci ! Votre question est transmise. Vous pouvez aussi nous écrire :', 'vi': 'Cảm ơn bạn! Câu hỏi đã được gửi. Bạn cũng có thể nhắn trực tiếp:'},
    'thanks': {'ru': 'Пожалуйста! Если появятся вопросы, пишите.', 'en': 'You are welcome! Write any time.', 'fr': 'Avec plaisir ! Écrivez-nous quand vous voulez.', 'vi': 'Không có gì ạ! Bạn cần gì cứ nhắn nhé.'},
}

def data(lang, d, src, faq, tdata):
    pk = lambda o: o.get(lang, o['ru'])
    ui = {k: tourpages.typo(v[lang], lang) if '\n' not in v[lang] else v[lang] for k, v in UI.items()}
    for k, s in (('f.name', 'form.name'), ('f.contact', 'form.contact'), ('f.contact.ph', 'form.contact.ph'), ('f.check', 'form.check'), ('f.err', 'form.err')):
        ui[k] = d[s]
    ui['esim'] = d['esim.text']; ui['esim.btn'] = d['esim.btn']
    for k in ('pc.agree', 'pc.link', 'pc.need'): ui[k] = d[k]   # consent box of the chat booking form
    ui['kids'] = '%s:\n%s\n%s' % (d['hm.kids.title'], '\n'.join('• %s: %s' % (d['hm.kid%d.h' % i], d['hm.kid%d.p' % i].split(' · ')[0]) for i in (1, 2, 3)), UI['kids.tail'][lang])
    ui.pop('kids.tail')
    tours = []
    for tid in TOURS:
        t = tdata['TS'][tid]; c = tourpages.content(tdata, tid, lang, d)
        cap = lambda x: x[:1].upper() + x[1:]
        tours.append({'id': tid, 't': tourpages.typo(d[t['title']], lang), 'lead': d[t['lead']], 'price': d[t['price']], 'pp': d[t['pp']],
                      'facts': [d[k] for k in t['facts']], 'incl': [cap(x) for x in c['incl'] if x], 'url': '/%s/tours/%s/' % (lang, tourpages.SLUG[tid]), 'keys': TOUR_KEYS[tid]})
    return {'lang': lang, 'ui': ui, 'tours': tours,             'faq': [{'a': tourpages.typo(pk(faq[i]['a']), lang), 'keys': k, 'sea': i in (2, 3), 'meet': i == 3} for i, k in FAQ_KEYS.items()]}
