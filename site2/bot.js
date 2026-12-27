/* PRONET Travel chat assistant: answers from the site's own data (/bot/<lang>.json, made by bot.py).
   No AI service and no outside script. Questions it cannot answer go to the same Netlify form as the main page. */
(function () {
  "use strict";
  if (window.__ptBot) return; window.__ptBot = 1;
  var cache = {}, D = null, panel = null, log, input, busy = false, scrollY0 = 0, lastFocus = null, started = "";
  var LANG_EN = { ru: "Russian", en: "English", fr: "French", vi: "Vietnamese" };
  var LABEL = { ru: ["Открыть чат", "Есть вопрос?"], en: ["Open chat", "Any questions?"], fr: ["Ouvrir le chat", "Une question ?"], vi: ["Mở khung chat", "Bạn cần hỏi gì?"] };
  var ICON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H10l-4.5 4v-4H4z"/></svg>';
  function pageLang() { var l = (document.documentElement.lang || "en").slice(0, 2); return LANG_EN[l] ? l : "en"; }
  function small() { return window.matchMedia("(max-width:900px)").matches; }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function norm(s) { return " " + s.toLowerCase().replace(/ё/g, "е").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/й/g, "и").replace(/[^a-z0-9а-я-]+/g, " ").trim() + " "; }
  function has(q, keys) { var best = 0; keys.forEach(function (k) { var n = norm(k).slice(0, -1); if (n.length > 1 && q.indexOf(n.length < 5 ? n + " " : n) >= 0) best = Math.max(best, n.length); }); return best; }
  function track(name, p) { try { window.dataLayer = window.dataLayer || []; p = p || {}; p.event = "pt_" + name; p.site_language = pageLang(); window.dataLayer.push(p); } catch (e) {} }

  var css = '.pb-fab,.pb-hdr{font:inherit;cursor:pointer;border:0;color:inherit}' +
    '.pb-fab{position:fixed;right:22px;bottom:22px;z-index:45;display:inline-flex;align-items:center;gap:9px;min-height:52px;padding:0 20px 0 16px;border-radius:999px;background:var(--navy);color:var(--cream);font-weight:700;font-size:15px;box-shadow:0 10px 26px rgba(40,30,15,.3)}' +
    '.pb-fab:hover{background:var(--deep)}.pb-fab svg{color:var(--gold-light)}' +
    '.pb-hdr{display:none;width:42px;height:44px;padding:0;background:transparent;border-radius:10px;align-items:center;justify-content:center}' +
    '.pb{position:fixed;right:22px;bottom:22px;z-index:110;width:390px;height:min(610px,calc(100vh - 44px));display:flex;flex-direction:column;background:var(--paper);color:var(--navy);border-radius:20px;overflow:hidden;box-shadow:0 22px 60px rgba(40,30,15,.34);font-size:15px;line-height:1.45;text-align:left}' +
    '.pb[hidden]{display:none}' +
    '.pb-top{display:flex;align-items:center;gap:10px;padding:13px 10px 13px 18px;background:var(--navy);color:var(--cream);flex:none}' +
    '.pb-top div{flex:1;min-width:0}.pb-top b{display:block;font-size:15.5px}.pb-top small{display:block;font-size:12.5px;color:var(--gold-light)}' +
    '.pb-x{width:44px;height:44px;border:0;background:transparent;color:inherit;font-size:26px;line-height:1;cursor:pointer;border-radius:10px;flex:none}' +
    '.pb-log{flex:1;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:16px 14px;display:flex;flex-direction:column;gap:10px}' +
    '.pb-log>*{flex:none}' +
    '.pb-m{max-width:88%;padding:10px 13px;border-radius:16px 16px 16px 5px;background:#fff;border:1px solid var(--line);white-space:pre-line;overflow-wrap:anywhere;align-self:flex-start}' +
    '.pb-m.me{align-self:flex-end;border-radius:16px 16px 5px 16px;background:var(--deep);border-color:var(--deep);color:var(--cream)}' +
    '.pb-m .pb-price{display:block;font-weight:800;font-size:17px;margin:4px 0}.pb-m small{color:var(--muted);font-size:13.5px;font-weight:500}' +
    '.pb-m strong{display:block;font-size:15.5px;line-height:1.3}' +
    '.pb-c{display:flex;flex-wrap:wrap;gap:7px}' +
    '.pb-c button,.pb-c a{font:inherit;font-size:14px;font-weight:700;min-height:40px;padding:8px 14px;border-radius:999px;border:1px solid var(--sand);background:transparent;color:var(--sand-dark);cursor:pointer;text-align:left;text-decoration:none;display:inline-flex;align-items:center}' +
    '.pb-c button:hover,.pb-c a:hover{background:var(--cream)}.pb-c .pri{background:var(--sand);color:var(--ink)}.pb-c .pri:hover{background:#c39a54}' +
    '.pb-c.list{flex-direction:column}.pb-c.list button{border-radius:12px;width:100%;justify-content:space-between;gap:12px;line-height:1.3}.pb-c.list span:last-child{white-space:nowrap;color:var(--navy)}' +
    '.pb-f{background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:9px}' +
    '.pb-f label{font-size:13px;font-weight:700}.pb-f input,.pb-f textarea{display:block;width:100%;margin-top:4px;font:inherit;font-size:16px;font-weight:500;padding:9px 12px;border:1px solid var(--line);border-radius:10px;background:#fff;color:var(--ink)}' +
    '.pb-f textarea{min-height:64px;resize:vertical}.pb-f button{font:inherit;font-weight:800;min-height:46px;border:0;border-radius:999px;background:var(--sand);color:var(--ink);cursor:pointer}.pb-f button:disabled{opacity:.6}' +
    '.pb-f p{font-size:13.5px;color:#9a2b1c;margin:0}.pb-f p:empty{display:none}' +
    '.pb-in{display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));border-top:1px solid var(--line);flex:none;background:var(--paper)}' +
    '.pb-in input{flex:1;min-width:0;font:inherit;font-size:16px;min-height:46px;padding:8px 16px;border:1px solid var(--line);border-radius:999px;background:#fff;color:var(--ink)}' +
    '.pb-in button{width:46px;height:46px;flex:none;border:0;border-radius:50%;background:var(--sand);color:var(--ink);cursor:pointer;display:flex;align-items:center;justify-content:center}' +
    '.modal-open .pb-fab,.pb-on .pb-fab{visibility:hidden}' +
    /* phones: no second fixed element (see "stable mobile layout" in index.html), the button lives in the header and the chat is full screen */
    '@media (max-width:900px){.pb-fab{display:none}.pb-hdr{display:inline-flex}.pb{left:0;right:0;top:0;bottom:auto;width:100%;height:100%;height:100dvh;border-radius:0}}' +
    '@media (max-width:380px){.pb-hdr{width:36px}}@media print{.pb-fab,.pb-hdr,.pb{display:none}}';
  document.head.appendChild(el("style", "", css));

  var fab = el("button", "pb-fab"), hdr = el("button", "pb-hdr");
  fab.type = hdr.type = "button"; hdr.innerHTML = ICON;
  function labels() { var t = LABEL[pageLang()]; fab.innerHTML = ICON; fab.appendChild(el("span", "", t[1])); fab.setAttribute("aria-label", t[0]); hdr.setAttribute("aria-label", t[0]); }
  labels();
  document.body.appendChild(fab);
  var burger = document.getElementById("burger"); if (burger) burger.parentNode.insertBefore(hdr, burger);
  fab.addEventListener("click", open); hdr.addEventListener("click", open);
  new MutationObserver(labels).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  function load(l) { if (cache[l]) return Promise.resolve(cache[l]); return fetch("/bot/" + l + ".json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { cache[l] = j; return j; }); }
  function bottom(node) { requestAnimationFrame(function () { if (node && node.offsetHeight > log.clientHeight - 40) log.scrollTop = node.offsetTop - log.offsetTop - 10; else log.scrollTop = log.scrollHeight; }); }
  function say(text, me) { var m = el("div", "pb-m" + (me ? " me" : ""), text); log.appendChild(m); bottom(); return m; }
  function chips(list, cls) {
    var c = el("div", "pb-c" + (cls ? " " + cls : ""));
    list.forEach(function (x) {
      var b = el(x.href ? "a" : "button", x.pri ? "pri" : "");
      if (x.right) { b.appendChild(el("span", "", x.t)); b.appendChild(el("span", "", x.right)); } else b.textContent = x.t;
      if (x.href) { b.href = x.href; if (/^https:/.test(x.href)) { b.target = "_blank"; b.rel = "noopener"; } } else { b.type = "button"; b.addEventListener("click", function () { if (!x.quiet) say(x.t, true); x.go(); }); }
      c.appendChild(b);
    });
    log.appendChild(c); bottom(); return c;
  }
  function direct() { chips([{ t: "Telegram", href: "https://t.me/Boat_nhatrang" }, { t: "Zalo", href: "https://zalo.me/84389935306" }]); }
  function menu() {
    var u = D.ui;
    chips([{ t: u["c.tours"], go: tours, pri: true }, { t: u["c.meet"], go: function () { faq(1); } }, { t: u["c.pickup"], go: pickup }, { t: u["c.kids"], go: kids }, { t: u["c.book"], go: function () { lead("bookform", ""); } }, { t: u["c.human"], go: human }]);
  }
  function tours() { say(D.ui.tours); chips(D.tours.map(function (t) { return { t: t.t, right: t.price, go: function () { tour(t); } }; }), "list"); }
  function tour(t) {
    var m = el("div", "pb-m"); m.appendChild(el("strong", "", t.t));
    var p = el("span", "pb-price", t.price + " "); p.appendChild(el("small", "", t.pp)); m.appendChild(p);
    m.appendChild(document.createTextNode(t.facts.join("\n") + "\n\n" + t.lead + (t.incl.length ? "\n\n" + D.ui.incl + ": " + t.incl.join(", ") : "")));
    log.appendChild(m);
    chips([{ t: D.ui["c.book"], pri: true, go: function () { lead("bookform", t.t + ", ", t); } }, { t: D.ui.more, href: t.url }, { t: D.ui["c.tours"], go: tours }]);
    bottom(); track("chat_tour", { tour: t.id });
  }
  function faq(i) { var f = D.faq[i]; say((f.sea ? D.tours[0].t + ":\n" : "") + f.a); if (f.meet) say(D.ui.pickup); chips([{ t: D.ui["c.tours"], go: tours }, { t: D.ui["c.human"], go: human }]); }
  function pickup() { say(D.ui.pickup); chips([{ t: D.ui["c.tours"], go: tours }, { t: D.ui["c.book"], go: function () { lead("bookform", ""); } }]); }
  function kids() { say(D.ui.kids); chips([{ t: D.ui["c.tours"], go: tours }, { t: D.ui["c.human"], go: human }]); }
  function human() { say(D.ui.contact); direct(); lead("handoff", ""); }

  function lead(textKey, q, t) {
    say(D.ui[textKey]);
    var u = D.ui, f = el("form", "pb-f"); f.noValidate = true;
    function field(label, tag, ph, ac) { var l = el("label", "", label), i = el(tag); if (ph) i.placeholder = ph; if (ac) i.autocomplete = ac; l.appendChild(i); f.appendChild(l); return i; }
    var n = field(u["f.name"], "input", "", "name"), c = field(u["f.contact"], "input", u["f.contact.ph"], "tel"), m = field(u["f.q"], "textarea"), err = el("p"), b = el("button", "", u["f.send"]);
    // consent to the privacy policy (same rule as the site forms): without it, show how to call or e-mail instead
    var pc = el("div", "pc"), pl = el("label"), pb = el("input"), ps = el("span"), pa = el("a", "", u["pc.link"]), alt = el("p", "pc-alt");
    pb.type = "checkbox"; pb.className = "pc-box"; pa.href = "/" + D.lang + "/privacy/"; pa.target = "_blank"; pa.rel = "noopener";
    ps.appendChild(document.createTextNode(u["pc.agree"] + " ")); ps.appendChild(pa); pl.appendChild(pb); pl.appendChild(ps); pc.appendChild(pl);
    alt.hidden = true; alt.appendChild(document.createTextNode(u["pc.need"] + " "));
    var tel = el("a", "", "+84 389 935 306"), mail = el("a", "", "travel@pronetservicesvn.com"); tel.href = "tel:+84389935306"; mail.href = "mailto:travel@pronetservicesvn.com";
    alt.appendChild(tel); alt.appendChild(document.createTextNode(" · ")); alt.appendChild(mail); pc.appendChild(alt);
    pb.addEventListener("change", function () { if (pb.checked) { pc.classList.remove("bad"); alt.hidden = true; } });
    m.value = q || ""; m.maxLength = 1000; err.setAttribute("role", "alert"); b.type = "submit"; f.appendChild(pc); f.appendChild(err); f.appendChild(b);
    f.addEventListener("submit", function (e) {
      e.preventDefault(); e.stopPropagation();
      if (!n.value.trim() || !c.value.trim()) { err.textContent = u["f.check"]; (n.value.trim() ? c : n).focus(); return; }
      if (!pb.checked) { pc.classList.add("bad"); alt.hidden = false; err.textContent = ""; pb.focus(); bottom(); return; }
      b.disabled = true; err.textContent = "";
      var v = { "form-name": "contact", "bot-field": "", name: n.value.trim(), contact: c.value.trim(), tour: t ? t.id : "other", message: m.value.trim(), consent: "yes, " + new Date().toISOString(), source: "Chat bot, site language: " + LANG_EN[D.lang] };
      fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: Object.keys(v).map(function (k) { return k + "=" + encodeURIComponent(v[k]); }).join("&") })
        .then(function (r) { if (!r.ok) throw 0; f.remove(); say(u["f.sent"]); direct(); track("generate_lead", { tour: v.tour, place: "chat_bot" }); })
        .catch(function () { b.disabled = false; err.textContent = u["f.err"]; });
    });
    log.appendChild(f); bottom(f);
    if (!small()) n.focus({ preventScroll: true });
  }

  var K = {
    staff: ["huy", "hoan tien", "dat coc", "coc", "thanh toan", "chuyen khoan", "giam gia", "khuyen mai", "tour rieng", "di rieng", "con cho", "hoa don", "cancel", "refund", "deposit", "pay", "payment", "card", "discount", "private", "available", "availability", "invoice", "отмен", "возврат", "предоплат", "депозит", "оплат", "картой", "картои", "скидк", "индивидуальн", "частн", "есть места", "свободн", "annul", "rembours", "acompte", "payer", "paiement", "carte", "reduction", "prive", "disponib"],
    human: ["nhan vien", "tu van", "lien he", "dien thoai", "so dien thoai", "van phong", "dia chi", "zalo", "telegram", "whatsapp", "human", "manager", "contact", "phone", "office", "address", "operator", "менеджер", "оператор", "человек", "связаться", "телефон", "контакт", "офис", "адрес", "conseiller", "telephone", "bureau", "adresse"],
    kids: ["tre em", "tre con", "em be", "con nho", "child", "children", "kid", "kids", "baby", "ребен", "ребенок", "дети", "детск", "детей", "детям", "малыш", "enfant", "bebe"],
    pickup: ["don khach", "dua don", "don tai", "khach san", "pickup", "pick up", "pick-up", "hotel", "transfer", "трансфер", "отел", "забер", "забир", "гостиниц", "transfert", "prise en charge", "navette"],
    book: ["dat tour", "dat cho", "dat ve", "muon di", "book", "booking", "reserve", "reservation", "заброн", "брон", "запис", "reserver"],
    esim: ["esim", "e-sim", "sim", "internet", "wifi", "интернет", "симк", "сим", "есим"],
    price: ["hon mun", "хон мун", "dao", "island", "остров", "ile", "iles", "gia", "bao nhieu", "tour nao", "cac tour", "tour", "tours", "price", "prices", "cost", "how much", "цен", "стоит", "сколько", "стоимост", "тур", "туры", "экскурс", "prix", "combien", "tarif", "excursion"],
    hi: ["xin chao", "chao", "hello", "hi", "hey", "alo", "здравств", "привет", "добрыи", "bonjour", "salut"],
    thanks: ["cam on", "thank", "thanks", "спасибо", "благодар", "merci"]
  };
  function answer(text) {
    var q = norm(text), best = null, score = 0;
    if (has(q, K.staff)) return lead("handoff", text);
    D.tours.forEach(function (t) { var s = has(q, t.keys); if (s > score) { score = s; best = t; } });
    if (best && !has(q, K.kids) && !has(q, K.pickup) && !(best.id === "sea" && bestFaq(q) >= 0)) return tour(best);
    if (has(q, K.kids)) return kids();
    if (has(q, K.pickup)) return pickup();
    if (has(q, K.esim)) { say(D.ui.esim); chips([{ t: D.ui["esim.btn"], href: "https://pronetservicesvn.com/" + (D.lang === "en" ? "" : D.lang + "/") + "esim#catalog", pri: true }]); return; }
    if (has(q, K.human)) return human();
    var i = bestFaq(q); if (i >= 0) return faq(i);
    if (has(q, K.book)) return lead("bookform", text);
    if (has(q, K.price)) return tours();
    if (has(q, K.thanks)) return say(D.ui.thanks);
    if (has(q, K.hi)) { say(D.ui.hello); return menu(); }
    track("chat_unanswered"); lead("handoff", text);
  }
  function bestFaq(q) { var b = -1, s = 0; D.faq.forEach(function (f, i) { var v = has(q, f.keys); if (v > s) { s = v; b = i; } }); return b; }
  // a guest may write in another language than the page: answer in the language of the message
  function guess(t) { if (/[а-яё]/i.test(t)) return "ru"; if (/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(t) && !/[çœ]/i.test(t) && /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(t)) return "vi"; return ""; }

  function failed() { var l = pageLang(), t = { ru: "Чат сейчас недоступен. Напишите нам напрямую:", en: "The chat is unavailable right now. Please message us directly:", fr: "Le chat est indisponible. Écrivez-nous directement :", vi: "Khung chat đang lỗi. Bạn nhắn trực tiếp giúp nhé:" }; say(t[l]); direct(); }
  function build() {
    panel = el("div", "pb"); panel.hidden = true; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-labelledby", "pb-t");
    var top = el("div", "pb-top"), tt = el("div"), b = el("b"), s = el("small"), x = el("button", "pb-x", "×"); b.id = "pb-t"; x.type = "button";
    tt.appendChild(b); tt.appendChild(s); top.appendChild(tt); top.appendChild(x);
    log = el("div", "pb-log"); log.setAttribute("role", "log"); log.setAttribute("aria-live", "polite"); log.tabIndex = 0;
    var f = el("form", "pb-in"); input = el("input"); input.type = "text"; input.maxLength = 500; input.autocomplete = "off"; input.enterKeyHint = "send";
    var go = el("button"); go.type = "submit"; go.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    f.appendChild(input); f.appendChild(go); panel.appendChild(top); panel.appendChild(log); panel.appendChild(f); document.body.appendChild(panel);
    panel._txt = function () { var u = D.ui; b.textContent = u.title; s.textContent = u.sub; x.setAttribute("aria-label", u.close); input.placeholder = u.ph; input.setAttribute("aria-label", u.ph); go.setAttribute("aria-label", u.send); };
    x.addEventListener("click", close);
    panel.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.stopPropagation(); close(); } });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); e.stopPropagation(); var t = input.value.trim(); if (!t || busy || !D) return;
      input.value = ""; say(t, true); busy = true;
      var l = guess(t) || D.lang;
      load(l).then(function (j) { D = j; panel._txt(); answer(t); }, failed).then(function () { busy = false; });
    });
    if (window.visualViewport) { var fit = function () { if (panel.hidden || !small()) { panel.style.height = panel.style.top = ""; return; } panel.style.height = visualViewport.height + "px"; panel.style.top = visualViewport.offsetTop + "px"; }; visualViewport.addEventListener("resize", fit); visualViewport.addEventListener("scroll", fit); }
  }
  function open() {
    if (!panel) build();
    lastFocus = document.activeElement; panel.hidden = false; document.documentElement.classList.add("pb-on");
    var mn = document.getElementById("menu"), bar = document.getElementById("top-bar");
    if (mn && mn.classList.contains("open")) { mn.classList.remove("open"); if (bar) bar.classList.remove("open"); if (burger) burger.setAttribute("aria-expanded", "false"); }
    if (small()) { scrollY0 = window.scrollY; var s = document.body.style; s.position = "fixed"; s.top = -scrollY0 + "px"; s.left = s.right = "0"; }
    track("chat_open");
    var l = pageLang();
    load(l).then(function (j) {
      if (started !== l) { D = j; started = l; panel._txt(); log.textContent = ""; say(D.ui.hello); menu(); }
      if (!small()) input.focus(); else log.focus({ preventScroll: true });
    }, failed);
  }
  function close() {
    panel.hidden = true; document.documentElement.classList.remove("pb-on");
    var s = document.body.style;
    if (s.position === "fixed") { s.position = s.top = s.left = s.right = ""; var h = document.documentElement, b = h.style.scrollBehavior; h.style.scrollBehavior = "auto"; window.scrollTo(0, scrollY0); h.style.scrollBehavior = b; }
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
})();
