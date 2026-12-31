/* Cookie choice. Google Tag Manager (analytics) starts only after "Accept"; the choice is kept in this browser.
   Shown on every page; texts follow the page language (<html lang>), also when the main page switches language without reloading.
   Links with data-pc-link go to the privacy page in the current language; links with data-ck reopen this choice. */
(function () {
  var T = {
    ru: { text: "Мы используем куки для аналитики, чтобы понимать, что улучшить на сайте. Включим их, только если вы согласны.", yes: "Принять", no: "Отказаться", more: "Политика конфиденциальности" },
    en: { text: "We use cookies for analytics, to see what to improve on the site. They are turned on only if you agree.", yes: "Accept", no: "Decline", more: "Privacy policy" },
    fr: { text: "Nous utilisons des cookies d’analyse pour savoir quoi améliorer sur le site. Ils ne sont activés qu’avec votre accord.", yes: "Accepter", no: "Refuser", more: "Politique de confidentialité" },
    vi: { text: "Chúng tôi dùng cookie phân tích để biết cần cải thiện gì trên trang. Cookie chỉ được bật khi bạn đồng ý.", yes: "Đồng ý", no: "Từ chối", more: "Chính sách bảo mật" }
  };
  var KEY = "pt_consent", box = null;
  function lang() { var l = (document.documentElement.lang || "en").slice(0, 2); return T[l] ? l : "en"; }
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function links() {
    var l = lang(), a = document.querySelectorAll("[data-pc-link]");
    for (var i = 0; i < a.length; i++) a[i].setAttribute("href", "/" + l + "/privacy/");
  }
  function close() { if (box) { box.remove(); box = null; } }
  function choose(v) {
    set(v); close();
    if (v === "yes" && window.__ptGtm) window.__ptGtm();
    if (v === "no" && window.__ptGtmOn) location.reload();   // analytics was already running: a reload stops it
  }
  function show() {
    close();
    var t = T[lang()];
    box = document.createElement("div");
    box.className = "ck"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", t.more);
    box.innerHTML = '<p></p><a data-pc-link></a><div class="ck-b"><button type="button" class="ck-no"></button><button type="button" class="ck-yes"></button></div>';
    box.querySelector("p").textContent = t.text;
    box.querySelector("a").textContent = t.more;
    box.querySelector(".ck-no").textContent = t.no;
    box.querySelector(".ck-yes").textContent = t.yes;
    box.querySelector(".ck-no").onclick = function () { choose("no"); };
    box.querySelector(".ck-yes").onclick = function () { choose("yes"); };
    document.body.appendChild(box); links();
  }
  var css = document.createElement("style");
  css.textContent = ".ck{position:fixed;z-index:400;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));max-width:560px;margin:0 auto;background:#fdf9f1;color:#1d2b33;border:1px solid rgba(0,0,0,.1);border-radius:18px;box-shadow:0 14px 40px rgba(0,0,0,.18);padding:16px 18px;font:14px/1.5 Manrope,system-ui,sans-serif}"
    + ".ck p{margin:0 0 4px}.ck a{color:#8a6420;font-weight:700;text-decoration:underline}"
    + ".ck-b{display:flex;gap:10px;margin-top:12px}.ck-b button{flex:1;min-height:44px;border-radius:999px;font:inherit;font-weight:800;cursor:pointer;border:1px solid #c9a35c}"
    + ".ck-no{background:transparent;color:#1d2b33}.ck-yes{background:#c9a35c;color:#1b140a}";
  document.head.appendChild(css);
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-ck]");
    if (a) { e.preventDefault(); show(); }
  });
  function start() {
    links();
    if (!get()) show();
    try { new MutationObserver(function () { links(); if (box) show(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] }); } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
