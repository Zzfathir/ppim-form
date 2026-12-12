/**
 * Client IP for rate limiting. Production sits behind Cloudflare, which always
 * overwrites CF-Connecting-IP with the real visitor address. It only *appends* to
 * X-Forwarded-For, so that header's first entry can be faked by the visitor and is
 * just a fallback for setups without Cloudflare.
 */
export function clientIpFrom(headers: Pick<Headers, "get">): string {
  return (
    headers.get("cf-connecting-ip")?.trim() ||
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}
