// Confirmation e-mail to the guest after a booking request.
// Netlify runs a function with this name by itself after every verified form submission (spam is filtered out before).
// It sends from the travel@ mailbox through Zoho and needs these site environment variables (see README):
//   MAIL_USER  travel@pronetservicesvn.com
//   MAIL_PASS  a Zoho app password for that mailbox
//   MAIL_HOST  optional, smtppro.zoho.com by default (smtppro.zoho.eu for an account on zoho.eu)
// Only checked, structured values go into the e-mail (booking number, tour, date, guests, sums, our own texts).
// Nothing a stranger types is passed on, so the form can't be used to send messages to other people.
import nodemailer from "nodemailer";
import T from "./texts.mjs";

const ID = /^PT-\d{4}-\d{3}$/;
const MAIL = /^[^\s@<>()[\],;:"\\]{1,64}@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,24}$/i;
const LOCALE = { ru: "ru-RU", en: "en-GB", fr: "fr-FR", vi: "vi-VN" };

// same as cartMoney() on the site
const money = (n, l) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, { en: ",", vi: "." }[l] || "\u00a0") + "\u00a0\u20ab";
const num = (s) => parseInt(String(s).replace(/,/g, ""), 10);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// the "total" field is written by cartText() on the site, e.g.
// "adults 2 x 900,000 = 1,800,000 + children 1 x 630,000 = 630,000 | TOTAL 2,430,000 VND" or "VIP boat 7,000,000 + tickets 3 x 200,000 = 600,000 | TOTAL 7,600,000 VND"
function sums(total, l, t) {
  const [parts, end] = String(total || "").split(" | TOTAL ");
  const m = /^(from )?([\d,]+) VND$/.exec(end || "");
  if (!m) return null;
  const rows = [];
  for (const p of parts.split(" + ")) {
    let x;
    if ((x = /^(adults|children|VIP|tickets) (\d+) x ([\d,]+) = ([\d,]+)$/.exec(p))) {
      rows.push(t("cart." + ({ VIP: "group", tickets: "extra" }[x[1]] || x[1])) + " " + x[2] + " \u00d7 " + money(num(x[3]), l) + " = " + money(num(x[4]), l));
    } else if ((x = /^VIP boat (?:from )?([\d,]+)$/.exec(p))) {
      rows.push(t("cart.boat") + ": " + money(num(x[1]), l));
    }
  }
  return { rows, total: t("cart.total") + ": " + money(num(m[2]), l) };   // a plain sum, never "from"
}

// d: the submitted fields. Returns null when there is nothing to send.
export function buildMail(d = {}) {
  const contact = String(d.contact || "").trim();
  const to = String(d.email || "").trim() || (MAIL.test(contact) ? contact : "");
  const id = String(d.order || "");
  if (!MAIL.test(to) || to.length > 254 || !ID.test(id)) return null;
  const l = T.langs[d.lang] ? d.lang : "en", t = (k) => T.langs[l][k] || T.langs.en[k] || "";
  const tid = Object.keys(T.tour_en).find((k) => T.tour_en[k] === d.tour);
  let date = "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(d.date || "")) {
    date = new Date(d.date + "T00:00:00Z").toLocaleDateString(LOCALE[l], { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    date = date.charAt(0).toUpperCase() + date.slice(1);
  }
  const s = sums(d.total, l, t), co = T.co;
  const order = [
    tid ? t("mail.tour") + ": " + T.langs[l].tours[tid] : "",
    date ? t("mail.date") + ": " + date : "",
    ...(s ? s.rows : []),
  ].filter(Boolean);
  const steps = ["conf.s1", "conf.s2", "conf.s3"].map((k) => t(k));
  const subject = t("conf.no") + " " + id + " " + t("conf.got") + " \u2014 PRONET Travel";

  const text = [
    t("mail.hi"), t("mail.lead"), "",
    t("conf.no") + " " + id, ...order, ...(s ? [s.total] : []), "",
    t("conf.next") + ":", ...steps.map((x, i) => i + 1 + ". " + x), "",
    t("mail.reply"), "",
    t("conf.contacts") + ":", "Telegram " + co.tg + " \u2014 " + co.tgUrl, "Zalo " + co.zalo + " \u2014 " + co.zaloUrl, "https://" + co.site, "",
    co.name, t("conf.mst") + " " + co.mst, co.addr, "",
    t("mail.why"),
  ].join("\n");

  const P = 'style="margin:0 0 12px;font-size:15px;line-height:1.5;color:#13294b"';
  const H = 'style="margin:22px 0 8px;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#9a7230"';
  const html = `<!doctype html><html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(subject)}</title></head><body style="margin:0;padding:0;background:#f4efe4">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4efe4"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fdf9f1;border-radius:16px;border-top:6px solid #b28842;font-family:Arial,Helvetica,sans-serif">
<tr><td style="padding:28px 28px 24px">
<p style="margin:0 0 18px;font-size:13px;font-weight:700;letter-spacing:.12em;color:#9a7230">PRONET TRAVEL</p>
<p ${P}>${esc(t("mail.hi"))}</p>
<p ${P}>${esc(t("mail.lead"))}</p>
<div style="margin:18px 0;padding:16px 18px;border-radius:12px;background:#fff;border:1px solid #eadfca">
<p style="margin:0 0 10px;font-size:20px;font-weight:700;color:#13294b">${esc(t("conf.no") + " " + id)}</p>
${order.map((x) => `<p style="margin:0 0 6px;font-size:15px;line-height:1.45;color:#13294b">${esc(x)}</p>`).join("\n")}
${s ? `<p style="margin:10px 0 0;padding-top:10px;border-top:1px solid #eadfca;font-size:17px;font-weight:700;color:#13294b">${esc(s.total)}</p>` : ""}
</div>
<p ${H}>${esc(t("conf.next"))}</p>
<ol style="margin:0 0 12px;padding-left:20px;font-size:15px;line-height:1.5;color:#13294b">${steps.map((x) => `<li style="margin:0 0 4px">${esc(x)}</li>`).join("")}</ol>
<p ${P}>${esc(t("mail.reply"))}</p>
<p ${H}>${esc(t("conf.contacts"))}</p>
<p ${P}><a href="${esc(co.tgUrl)}" style="color:#13294b;font-weight:700">Telegram ${esc(co.tg)}</a> &nbsp;·&nbsp; <a href="${esc(co.zaloUrl)}" style="color:#13294b;font-weight:700">Zalo ${esc(co.zalo)}</a><br><a href="https://${esc(co.site)}" style="color:#9a7230">${esc(co.site)}</a></p>
<p style="margin:20px 0 0;padding-top:14px;border-top:1px solid #eadfca;font-size:12.5px;line-height:1.55;color:#5f6b7a"><b style="color:#13294b">${esc(co.name)}</b><br>${esc(t("conf.mst") + " " + co.mst)}<br>${esc(co.addr)}</p>
<p style="margin:14px 0 0;font-size:12px;line-height:1.5;color:#8a93a0">${esc(t("mail.why"))}</p>
</td></tr></table></td></tr></table></body></html>`;
  return { to, id, subject, text, html };
}

export default async (req) => {
  let body;
  try { body = await req.json(); } catch { return new Response("bad request", { status: 400 }); }
  const p = body.payload || body;   // { payload: { form_name, data: { fields } } }
  if (p.form_name && p.form_name !== "contact") return new Response("other form");
  const m = buildMail(p.data || {});
  if (!m) return new Response("nothing to send");
  const { MAIL_USER: user, MAIL_PASS: pass, MAIL_HOST: host = "smtppro.zoho.com" } = process.env;
  if (!user || !pass) { console.log("confirmation e-mail off: MAIL_USER / MAIL_PASS are not set", m.id); return new Response("off"); }
  try {
    const tr = nodemailer.createTransport({ host, port: 465, secure: true, auth: { user, pass } });
    await tr.sendMail({ from: { name: "PRONET Travel", address: user }, to: m.to, replyTo: user, subject: m.subject, text: m.text, html: m.html });
    console.log("confirmation e-mail sent", m.id);
  } catch (e) {
    console.error("confirmation e-mail failed", m.id, e && e.message);   // the booking itself is already saved in Netlify Forms
  }
  return new Response("ok");
};
