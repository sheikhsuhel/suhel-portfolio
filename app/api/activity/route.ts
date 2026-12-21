import { sameOrigin } from "../../server/origin";
import { events, projectViews } from "../../analytics-events";
import { dashboardToken, dayKey, measureVisit, redisConfigured, transaction } from "../../server/analytics";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return new Response(null, {status: 403});
  if (request.headers.get("dnt") === "1" || request.headers.get("sec-gpc") === "1") return new Response(null, {status: 204});
  if (!redisConfigured() || !dashboardToken()) return new Response(null, {status: 204});
  if (Number(request.headers.get("content-length")) > 32) return new Response(null, {status: 413});
  const reader = request.body?.getReader();
  if (!reader) return new Response(null, {status: 400});
  const bytes: number[] = [];
  while (true) {
    const {done, value} = await reader.read();
    if (done) break;
    if (bytes.length + value.length > 32) { await reader.cancel(); return new Response(null, {status: 413}); }
    bytes.push(...value);
  }
  const event = new TextDecoder().decode(new Uint8Array(bytes));
  if (!Object.hasOwn(events, event)) return new Response(null, {status: 400});
  const now = Date.now();
  const key = dayKey(new Date(now));
  const headers = new Headers({ "Cache-Control": "private, no-store" });
  try {
    const commands: (string | number)[][] = [["HINCRBY", key, event, 1], ["EXPIRE", key, 35 * 86400]];
    if (event === "home" || Object.hasOwn(projectViews, event)) {
      commands.push(...await measureVisit(request, key, now, headers));
    }
    await transaction(commands);
    return new Response(null, {status: 204, headers});
  } catch { return new Response(null, {status: 503}); }
}
