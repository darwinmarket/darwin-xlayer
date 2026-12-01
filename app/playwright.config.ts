import { defineConfig } from "@playwright/test";

/**
 * Smoke tests against a running app on port 3050 reading a local fork of X Layer.
 * The app lives under its basePath (/xlayer): baseURL ends with a slash and the specs navigate
 * with relative paths ("./", "studio"), which resolve under it.
 *   npm run build && npm run e2e         (starts `next start` on 3050 unless one is already up)
 * E2E_RPC points the test wallet at the same chain the app reads (default 127.0.0.1:8546).
 */
export default defineConfig({
  testDir: "./e2e",
  timeout: 120_000,
  expect: { timeout: 30_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: withSlash(process.env.E2E_BASE_URL || "http://localhost:3050/xlayer"),
    headless: true,
    viewport: { width: 1360, height: 900 },
    trace: "retain-on-failure",
  },
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : { command: "npx next start -p 3050", url: "http://localhost:3050/xlayer", reuseExistingServer: true, timeout: 60_000 },
});

function withSlash(url: string) {
  return url.endsWith("/") ? url : `${url}/`;
}
