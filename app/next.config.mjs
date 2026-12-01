/** @type {import('next').NextConfig} */
const nextConfig = {
  // Served at https://app.darwin.market/xlayer through the main app's proxy rewrite.
  // next/link, next/image and the router add the prefix themselves; raw asset URLs go through
  // `asset()` in src/lib/basePath.ts.
  basePath: "/xlayer",
  reactStrictMode: true,
  poweredByHeader: false,
};
export default nextConfig;
