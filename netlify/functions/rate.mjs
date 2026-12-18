// Approximate dollar rate for the order summary ("≈ $98").
// Netlify keeps the answer for 12 hours, so the source is asked a couple of times a day
// and visitors get it from the cache at once. The page shows a built-in rate until this answers.
const SOURCES = [
  "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.min.json",
  "https://latest.currency-api.pages.dev/v1/currencies/usd.min.json",   // mirror of the same free, open data
];

function json(body, cdnSeconds) {
  return new Response(JSON.stringify(body), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      "Netlify-CDN-Cache-Control": `public, durable, max-age=${cdnSeconds}, stale-while-revalidate=86400`,
    },
  });
}

export default async () => {
  for (const url of SOURCES) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(4000) });
      if (!r.ok) continue;
      const j = await r.json(), vnd = j && j.usd && Number(j.usd.vnd);
      if (vnd > 20000 && vnd < 40000) return json({ vnd: Math.round(vnd), date: j.date || null }, 43200);   // a sane dong rate only
    } catch (e) { /* try the next source */ }
  }
  return json({ vnd: null }, 600);   // nothing usable: the page keeps its built-in rate; ask again in 10 minutes
};

export const config = { path: "/api/rate" };
