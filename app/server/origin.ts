// Next.js rewrites loopback IPs in request.url to localhost. The Host header
// retains the exact hostname and port that the browser used for this request.
export function sameOrigin(request: Request): boolean {
  const target = new URL(request.url);
  const host = request.headers.get("host") ?? target.host;
  return request.headers.get("origin") === target.protocol + "//" + host;
}
