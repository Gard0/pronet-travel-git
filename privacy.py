# Privacy policy page in every language: /<lang>/privacy/
# Plain words, what the site really does: the booking forms (Netlify Forms), the optional confirmation e-mail (Zoho Mail),
# analytics only after "Accept" in the cookie box (Google Tag Manager / Google Analytics), the chat assistant (no AI, answers from the page).
import html

EMAIL = 'travel@pronetservicesvn.com'
UPDATED = '2026-12-27'
KEEP_MONTHS = 1   # how long booking requests are kept (the texts say it in words)

T = {
 'ru': dict(title='Политика конфиденциальности', updated='Обновлено', sections=[
  ('Кто мы', 'Сайт travel.pronetservicesvn.com принадлежит компании {co}, MST {mst}, адрес: {addr}. Мы отвечаем за ваши данные. Вопросы: {mail}.'),
  ('Какие данные мы получаем', 'Только то, что вы сами указали в заявке: имя, телефон или Telegram / Zalo, e-mail (если указали), отель или место посадки (если указали), тур, дату, количество взрослых и детей, комментарий, язык сайта и время согласия.'),
  ('Зачем', 'Чтобы подтвердить бронь, связаться с вами по туру, передать список гостей партнёру, который проводит тур (лодка, автобус, гид), и отправить письмо с номером заявки, если вы указали e-mail. Рекламу и рассылки мы не отправляем.'),
  ('Кто ещё видит данные', 'Netlify (хранение сайта и заявок, США), Zoho Mail (письмо-подтверждение), партнёр, который проводит ваш тур, порт (данные паспорта для выхода в море), а также Telegram или Zalo, если вы пишете нам там. Мы не продаём и не передаём данные другим компаниям.'),
  ('Паспорт', 'Для выхода в море порт требует данные паспорта гостей. Мы передаём их в порту и сразу удаляем, копии паспортов не храним. Через форму на сайте паспорт не нужен.'),
  ('Сколько храним', 'Заявки храним 1 месяц после даты тура, чтобы ответить на вопросы, потом удаляем.'),
  ('Куки и аналитика', 'Аналитика Google (через Google Tag Manager) включается только после кнопки «Принять». Она показывает, какие страницы смотрят, без вашего имени и контактов. Если вы нажали «Отказаться», аналитические куки не ставятся. Изменить выбор можно по ссылке «Настройки куки» внизу любой страницы. Сайт также запоминает в вашем браузере выбор по куки.'),
  ('Чат-помощник', 'Помощник на сайте отвечает готовыми текстами со страницы. Он не использует искусственный интеллект и не сохраняет переписку. Если вы оставите в нём имя и контакт, это будет обычная заявка.'),
  ('Ваши права', 'Вы можете узнать, какие данные о вас у нас есть, исправить их, попросить удалить или отозвать согласие. Напишите на {mail} или позвоните {tel}. Ответим в течение 3 рабочих дней. Если не хотите оставлять данные на сайте, просто позвоните или напишите нам, заявку оформим вручную.'),
 ]),
 'en': dict(title='Privacy policy', updated='Updated', sections=[
  ('Who we are', 'The site travel.pronetservicesvn.com belongs to {co}, tax ID (MST) {mst}, address: {addr}. We are responsible for your data. Questions: {mail}.'),
  ('What data we receive', 'Only what you enter in a booking request: name, phone or Telegram / Zalo, e-mail (if given), hotel or pickup point (if given), tour, date, number of adults and children, comment, site language and the time of your consent.'),
  ('Why', 'To confirm your booking, contact you about the tour, pass the guest list to the partner who runs the tour (boat, bus, guide), and send an e-mail with your booking number if you gave an address. We send no ads or newsletters.'),
  ('Who else sees the data', 'Netlify (site and form hosting, USA), Zoho Mail (the confirmation e-mail), the partner who runs your tour, the port (passport details for going to sea), and Telegram or Zalo if you message us there. We do not sell or give your data to other companies.'),
  ('Passport', 'To go to sea, the port asks for the guests’ passport details. We hand them over at the port and delete them at once; we keep no passport copies. The booking form on the site never asks for a passport.'),
  ('How long we keep it', 'We keep booking requests for 1 month after the tour date, to answer any questions, then delete them.'),
  ('Cookies and analytics', 'Google analytics (through Google Tag Manager) starts only after you press “Accept”. It shows which pages are viewed, without your name or contacts. If you press “Decline”, no analytics cookies are set. You can change your choice with “Cookie settings” at the bottom of any page. The site also remembers your cookie choice in your browser.'),
  ('Chat assistant', 'The assistant on the site answers with ready texts from the page. It does not use artificial intelligence and does not keep the conversation. If you leave your name and contact in it, that is an ordinary booking request.'),
  ('Your rights', 'You can ask what data we have about you, correct it, ask us to delete it or withdraw your consent. Write to {mail} or call {tel}. We answer within 3 working days. If you prefer not to leave data on the site, just call or write to us and we will take the booking by hand.'),
 ]),
 'fr': dict(title='Politique de confidentialité', updated='Mise à jour', sections=[
  ('Qui sommes-nous', 'Le site travel.pronetservicesvn.com appartient à {co}, numéro fiscal (MST) {mst}, adresse : {addr}. Nous sommes responsables de vos données. Questions : {mail}.'),
  ('Données reçues', 'Uniquement ce que vous indiquez dans une demande : nom, téléphone ou Telegram / Zalo, e-mail (si indiqué), hôtel ou point de prise en charge (si indiqué), excursion, date, nombre d’adultes et d’enfants, commentaire, langue du site et heure de votre accord.'),
  ('Pourquoi', 'Pour confirmer la réservation, vous contacter au sujet de l’excursion, transmettre la liste des participants au partenaire qui l’organise (bateau, bus, guide) et envoyer un e-mail avec le numéro de réservation si vous avez indiqué une adresse. Aucune publicité ni newsletter.'),
  ('Qui d’autre voit les données', 'Netlify (hébergement du site et des formulaires, États-Unis), Zoho Mail (e-mail de confirmation), le partenaire qui organise votre excursion, le port (données du passeport pour la sortie en mer), ainsi que Telegram ou Zalo si vous nous y écrivez. Nous ne vendons ni ne cédons vos données à d’autres sociétés.'),
  ('Passeport', 'Pour sortir en mer, le port demande les données du passeport des participants. Nous les remettons au port et les supprimons aussitôt ; nous ne gardons aucune copie de passeport. Le formulaire du site ne demande jamais de passeport.'),
  ('Durée de conservation', 'Nous gardons les demandes 1 mois après la date de l’excursion, pour répondre à vos questions, puis nous les supprimons.'),
  ('Cookies et statistiques', 'Les statistiques Google (via Google Tag Manager) ne démarrent qu’après « Accepter ». Elles montrent les pages consultées, sans votre nom ni vos coordonnées. Si vous choisissez « Refuser », aucun cookie de statistiques n’est déposé. Vous pouvez changer d’avis via « Paramètres des cookies » en bas de chaque page. Le site garde aussi votre choix dans votre navigateur.'),
  ('Assistant de discussion', 'L’assistant du site répond avec des textes tout prêts de la page. Il n’utilise pas d’intelligence artificielle et ne garde pas la conversation. Si vous y laissez votre nom et un contact, c’est une demande de réservation ordinaire.'),
  ('Vos droits', 'Vous pouvez savoir quelles données nous avons sur vous, les corriger, demander leur suppression ou retirer votre accord. Écrivez à {mail} ou appelez le {tel}. Réponse sous 3 jours ouvrés. Si vous préférez ne pas laisser de données sur le site, appelez-nous ou écrivez-nous : nous prendrons la réservation nous-mêmes.'),
 ]),
 'vi': dict(title='Chính sách bảo mật', updated='Cập nhật', sections=[
  ('Chúng tôi là ai', 'Trang travel.pronetservicesvn.com thuộc {co}, MST {mst}, địa chỉ: {addr}. Chúng tôi chịu trách nhiệm về dữ liệu của bạn. Liên hệ: {mail}.'),
  ('Dữ liệu chúng tôi nhận', 'Chỉ những gì bạn điền vào yêu cầu đặt tour: tên, số điện thoại hoặc Telegram / Zalo, email (nếu có), khách sạn hoặc điểm đón (nếu có), tour, ngày, số người lớn và trẻ em, ghi chú, ngôn ngữ trang và thời điểm bạn đồng ý.'),
  ('Mục đích', 'Để xác nhận đặt chỗ, liên hệ với bạn về tour, gửi danh sách khách cho đối tác tổ chức tour (thuyền, xe, hướng dẫn viên) và gửi email kèm mã đặt chỗ nếu bạn để lại email. Chúng tôi không gửi quảng cáo hay bản tin.'),
  ('Ai khác thấy dữ liệu', 'Netlify (lưu trữ trang và biểu mẫu, Hoa Kỳ), Zoho Mail (email xác nhận), đối tác tổ chức tour của bạn, cảng (thông tin hộ chiếu để ra biển), và Telegram hoặc Zalo nếu bạn nhắn cho chúng tôi ở đó. Chúng tôi không bán hay chuyển dữ liệu cho công ty khác.'),
  ('Hộ chiếu', 'Để ra biển, cảng yêu cầu thông tin hộ chiếu của khách. Chúng tôi chuyển thông tin cho cảng và xóa ngay sau đó, không lưu bản sao hộ chiếu. Biểu mẫu trên trang không bao giờ hỏi hộ chiếu.'),
  ('Thời gian lưu', 'Chúng tôi lưu yêu cầu đặt tour 1 tháng sau ngày tour để trả lời câu hỏi, sau đó xóa.'),
  ('Cookie và thống kê', 'Thống kê Google (qua Google Tag Manager) chỉ bật sau khi bạn bấm “Đồng ý”. Thống kê cho biết trang nào được xem, không có tên hay liên hệ của bạn. Nếu bạn bấm “Từ chối”, không có cookie thống kê nào được đặt. Bạn có thể đổi lựa chọn qua “Cài đặt cookie” ở cuối mỗi trang. Trang cũng ghi nhớ lựa chọn cookie trong trình duyệt của bạn.'),
  ('Trợ lý trò chuyện', 'Trợ lý trên trang trả lời bằng các đoạn văn có sẵn trên trang. Trợ lý không dùng trí tuệ nhân tạo và không lưu cuộc trò chuyện. Nếu bạn để lại tên và liên hệ, đó là một yêu cầu đặt tour bình thường.'),
  ('Quyền của bạn', 'Bạn có thể hỏi chúng tôi đang có dữ liệu gì về bạn, sửa, yêu cầu xóa hoặc rút lại sự đồng ý. Gửi email tới {mail} hoặc gọi {tel}. Chúng tôi trả lời trong 3 ngày làm việc. Nếu không muốn để lại thông tin trên trang, bạn chỉ cần gọi hoặc nhắn cho chúng tôi để đặt tour trực tiếp.'),
 ]),
}

CSS = '''
  .pp{padding:110px 0 60px}.pp .wrap{max-width:780px}
  .pp h1{font-size:clamp(28px,4vw,40px);line-height:1.15;margin:0 0 8px;text-align:left;color:var(--ink);text-shadow:none}
  .pp .upd{color:var(--muted);font-size:14px;margin:0 0 26px}
  .pp h2{font-size:19px;margin:28px 0 8px;text-align:left;color:var(--navy)}
  .pp p{font-size:16px;line-height:1.65;color:var(--navy);margin:0}
  .pp a{color:var(--sand-dark);font-weight:700}
  .pp-top{position:fixed;top:0;left:0;right:0;z-index:30;background:rgba(253,249,241,.97);box-shadow:0 2px 14px rgba(0,0,0,.08)}
  .pp-top .wrap{display:flex;align-items:center;justify-content:space-between;min-height:68px;gap:12px}
  .pp-top .logo{color:var(--navy)}.pp-top .lang a{color:var(--navy)}
  .pp-top .lang a{font-size:12.5px;font-weight:700;padding:6px 8px;border-radius:999px;opacity:.8}.pp-top .lang a.on{opacity:1;background:var(--sand);color:var(--ink)}
'''


def page(lang, d, ctx, co):
    t = T[lang]; e = lambda x: html.escape(x, quote=False)
    base = ctx['BASE']; url = '%s/%s/privacy/' % (base, lang)
    fill = lambda x: e(x).replace('{co}', e(co['name'])).replace('{mst}', co['mst']).replace('{addr}', e(co['addr'])).replace('{keep}', str(KEEP_MONTHS)) \
        .replace('{mail}', '<a href="mailto:%s">%s</a>' % (EMAIL, EMAIL)).replace('{tel}', '<a href="tel:+84389935306">+84&nbsp;389&nbsp;935&nbsp;306</a>')
    body = ''.join('<h2>%s</h2><p>%s</p>' % (e(h), fill(p)) for h, p in t['sections'])
    alts = ''.join('<link rel="alternate" hreflang="%s" href="%s/%s/privacy/">\n' % (l, base, l) for l in T)
    langs = ''.join('<a href="/%s/privacy/" hreflang="%s"%s>%s</a>' % (l, l, ' class="on" aria-current="true"' if l == lang else '', l.upper()) for l in ['vi', 'en', 'fr', 'ru'])
    return '''<!doctype html>
<html lang="%(lang)s">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%(title)s | PRONET Travel</title>
<meta name="robots" content="index, follow">
<link rel="canonical" href="%(url)s">
%(alts)s<link rel="icon" href="/img/logo.png">
%(fonts)s
%(gtm)s
<style>%(css)s%(pcss)s</style>
</head>
<body>
<header class="pp-top"><div class="wrap"><a href="/%(lang)s/" class="logo" aria-label="PRONET Travel"><img src="%(logo)s" alt="" width="46" height="46"><span><b>PRONET</b><small>TRAVEL</small></span></a><div class="lang" role="group" aria-label="Language">%(langs)s</div></div></header>
<main class="pp"><div class="wrap">
<h1>%(title)s</h1>
<p class="upd">%(updated)s: %(date)s</p>
%(body)s
</div></main>
<footer><div class="wrap"><div class="copy">%(rights)s · <a href="/%(lang)s/">PRONET Travel</a> · <a href="#" data-ck>%(ck)s</a></div></div></footer>
</body>
</html>
''' % dict(lang=lang, title=e(t['title']), url=url, alts=alts, fonts=ctx['fonts'](lang), gtm=ctx['gtm'], css=ctx['css'], pcss=CSS, logo=ctx['logo'],
           langs=langs, updated=e(t['updated']), date=UPDATED, body=body, rights=e(d['footer.rights']), ck=e(d['ck.settings']))
