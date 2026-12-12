import { publicEnv } from "@/lib/env";

/**
 * Absolute URL for a redirect. In production it always uses NEXT_PUBLIC_APP_URL:
 * behind cPanel's LiteSpeed the app sees its own host as `localhost:3000`, so
 * `request.url` would send people there. In development the request's own
 * address is kept, so `next dev` works on any port.
 */
export function appUrl(path: string, request: { url: string }): URL {
  const base = process.env.NODE_ENV === "production" ? publicEnv.NEXT_PUBLIC_APP_URL : request.url;
  return new URL(path, base);
}
