export function redisConfigured() {
  return Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
}

export async function transaction(commands: (string | number)[][]): Promise<unknown[]> {
  const url = new URL("/multi-exec", process.env.UPSTASH_REDIS_REST_URL);
  if (url.protocol !== "https:") throw new Error("Secure storage required");
  const response = await fetch(url, {
    method: "POST", redirect: "error", headers: { Authorization: "Bearer " + process.env.UPSTASH_REDIS_REST_TOKEN, "Content-Type": "application/json" },
    body: JSON.stringify(commands), cache: "no-store", signal: AbortSignal.timeout(4000),
  });
  if (!response.ok) throw new Error("Analytics storage unavailable");
  const rows = await response.json() as {result?: unknown; error?: string}[];
  if (!Array.isArray(rows) || rows.length !== commands.length || rows.some(item => item.error)) throw new Error("Analytics read/write failed");
  return rows.map(row => row.result);
}

export function dayKey(date: Date) {
  return "portfolio:activity:" + date.toISOString().slice(0,10);
}

export function dashboardToken() {
  const token = process.env.ADMIN_ANALYTICS_TOKEN;
  return token && /^[\x20-\x7e]{32,}$/.test(token) ? token : undefined;
}

export const browserKey = "portfolio:unique-browsers";
export const visitField = "visits";

// Keep browser identifiers out of the public event payload and the daily hashes.
// Only the last page view of a random browser token is needed for a rolling count.
export async function measureVisit(request: Request, day: string, now: number, headers: Headers) {
  const cookies = request.headers.get("cookie") ?? "";
  const browser = cookies.match(/(?:^|;\s*)portfolio_browser=([a-f0-9]{32})(?:;|$)/)?.[1];
  const inSession = browser && /(?:^|;\s*)portfolio_visit=1(?:;|$)/.test(cookies);
  const id = browser ?? crypto.randomUUID().replaceAll("-", "");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(id));
  const hash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
  const attributes = "; Path=/api/activity; HttpOnly; Secure; SameSite=Strict";
  const week = 7 * 86400;
  headers.append("Set-Cookie", `portfolio_browser=${id}; Max-Age=${week}${attributes}`);
  headers.append("Set-Cookie", `portfolio_visit=1; Max-Age=1800${attributes}`);
  const commands: (string | number)[][] = [
    ["ZADD", browserKey, now, hash],
    ["ZREMRANGEBYSCORE", browserKey, "-inf", now - week * 1000],
    ["EXPIRE", browserKey, week],
  ];
  if (!inSession) commands.push(["HINCRBY", day, visitField, 1]);
  return commands;
}
