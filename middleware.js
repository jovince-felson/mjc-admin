/*
 * On Vercel: passes /api and /media on to mjc-api. To the browser it all stays one address, so the login cookie works.
 * On your own computer vite.config.js does this.
 */
import { ipAddress, rewrite } from "@vercel/functions";

export const config = { matcher: ["/api/:path*", "/media/:path*"] };

export default function middleware(request) {
  const { API_URL, SITE_SECRET } = process.env;
  if (!API_URL || !SITE_SECRET) return Response.json({ error: "API_URL or SITE_SECRET is missing in the Vercel settings of the admin panel." }, { status: 500 });

  const { pathname, search } = new URL(request.url);
  const headers = new Headers(request.headers);
  // The API counts wrong passwords per visitor; the secret proves that this address comes from us
  headers.set("x-client-ip", ipAddress(request) ?? "");
  headers.set("x-site-secret", SITE_SECRET);
  return rewrite(new URL(pathname + search, API_URL), { request: { headers } });
}
