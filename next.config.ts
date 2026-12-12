import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// cPanel's LiteSpeed hands requests to the app as host `localhost:3000`, so Server Actions
// would reject the browser's real origin as cross-site. Allow the app's public host.
const appHost = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_APP_URL ?? "").host;
  } catch {
    return undefined;
  }
})();

const nextConfig: NextConfig = {
  experimental: { serverActions: { allowedOrigins: appHost ? [appHost] : [] } },
  // Self-contained server build for cPanel (scripts/build-cpanel.sh). Off by default so
  // `npm start` keeps working locally.
  ...(process.env.NEXT_OUTPUT === "standalone" ? { output: "standalone" as const } : {}),
  // Cache Components is off: nearly every page depends on the auth and locale
  // cookies, so pages render dynamically per request (see DECISIONS.md).
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
