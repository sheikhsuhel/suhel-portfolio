import { events, projectViews } from "../analytics-events";
import { browserKey, dashboardToken, dayKey, redisConfigured, transaction, visitField } from "../server/analytics";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow", "Vary": "Authorization", "Referrer-Policy": "no-referrer" };

async function authorized(request: Request, token: string) {
  const auth = request.headers.get("authorization") ?? "";
  const expected = "Basic " + btoa("admin:" + token);
  const digest = (s: string) => crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  const [left, right] = await Promise.all([digest(auth), digest(expected)]);
  const a = new Uint8Array(left), b = new Uint8Array(right);
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= a[i] ^ b[i];
  return difference === 0;
}

export async function GET(request: Request) {
  const token = dashboardToken();
  if (!token) return new Response("Dashboard locked.", {status: 503, headers});
  if (!await authorized(request, token)) return new Response("Sign in to view analytics.", {status: 401, headers: {...headers, "WWW-Authenticate": 'Basic realm="Portfolio analytics", charset="UTF-8"'}});
  if (!redisConfigured()) return new Response("Analytics storage is not configured.", {status: 503, headers});
  const now = Date.now();
  const days = Array.from({length: 7}, (_, i) => dayKey(new Date(now - i * 86400000)));
  const fields = [visitField, ...Object.keys(events)];
  const labels = ["Visits", ...Object.values(events)];
  const since = Date.parse(days[6].slice(-10) + "T00:00:00Z");
  try {
    const result = await transaction([
      ...days.map(day => ["HMGET", day, ...fields]),
      ["ZCOUNT", browserKey, since, "+inf"],
    ]);
    const unique = result.pop();
    if (typeof unique !== "number" || !Number.isSafeInteger(unique) || unique < 0) throw new Error("Invalid visitor count");
    const rows = result.map(item => {
      if (!Array.isArray(item) || item.length !== labels.length) throw new Error("Invalid daily counts");
      return item.map(value => {
        if (value !== null && typeof value !== "number" && typeof value !== "string") throw new Error("Unexpected counter");
        const n = Number(value);
        if (!Number.isSafeInteger(n) || n < 0) throw new Error("Invalid count");
        return n;
      });
    });
    function total(field: string) {
      const index = fields.indexOf(field);
      return rows.reduce((sum, row) => sum + row[index], 0);
    }
    const projects = Object.entries(projectViews).map(([key, name]) => ({name, views: total(key)}))
      .sort((a, b) => b.views - a.views);
    const views = projects.reduce((sum, item) => sum + item.views, total("home"));
    const card = (label: string, n: number) => `<article><h3>${label}</h3><strong>${n}</strong></article>`;
    const summary = card("Total visits", total(visitField)) + card("Unique visitors", unique) + card("Page views", views);
    const actions = Object.entries(events).filter(([key]) => !Object.hasOwn(projectViews, key))
      .map(([key, label]) => card(label, total(key))).join("");
    const ranking = projects.map(({name, views}) => card(name, views)).join("");
    const table = days.map((day, i) => `<tr><th scope="row">${day.slice(-10)}</th>${rows[i].map(n => "<td>" + n + "</td>").join("")}</tr>`).join("");
    return new Response(`<!doctype html><html lang="en"><head>
      <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Portfolio analytics</title><style>
      *{box-sizing:border-box}body{font:1rem/1.5 system-ui;background:#07111f;color:#edf4fb;margin:auto;max-width:75rem;padding:clamp(1rem,4vw,4rem)}
      h1{font-size:clamp(2rem,5vw,3rem);margin:0}h2{font-size:1.25rem;margin:1.8rem 0 .75rem}p{color:#b8c7d9;max-width:78ch}
      section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,13rem),1fr));gap:.8rem}
      article{background:#10233a;padding:1rem;border-radius:.7rem}h3,th{font-size:.88rem;margin:0}
      strong{font-size:2rem;color:#f4d597}div{overflow:auto}table{border-collapse:collapse;width:100%}
      td,th{padding:.75rem;text-align:left;border-bottom:1px solid #496079;min-width:7rem}th:first-child{position:sticky;left:0;background:#07111f;min-width:8rem}
      </style></head><body><main><h1>Portfolio analytics</h1>
      <p>${days[6].slice(-10)} through ${days[0].slice(-10)} · UTC · Includes today</p>
      <h2>Traffic</h2><section>${summary}</section>
      <p>Visits restart after 30 minutes without a page view. Unique visitors are an estimate based on browsers. Blocking or clearing cookies can increase this number. Counts begin when tracking is enabled.</p>
      <h2>Most visited projects</h2><section>${ranking}</section>
      <h2>Activity</h2><section>${actions}</section>
      <p>Downloads count clicks. Contact clicks include LinkedIn. The same action can appear in more than one category.</p>
      <h2>Daily activity</h2><div tabindex="0" role="region" aria-label="Scrollable daily counts">
      <table aria-label="Daily activity"><thead><tr><th scope="col">Date (UTC)</th>${labels.map(l => "<th scope=col>" + l + "</th>").join("")}</tr></thead><tbody>${table}</tbody></table>
      </div></main></body></html>`, {headers: {...headers, "Content-Type": "text/html; charset=utf-8", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'"}});
  } catch { return new Response("Analytics temporarily unavailable.", {status: 503, headers}); }
}
