import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const BASE_URL = `http://localhost:${PORT}`;

// The tests build and start their own copy of the site with these values,
// which take priority over .env. That matters for MONGODB_URI: the homepage
// decides at build time whether the contact form is enabled, so it has to be
// set, but nothing listens on this address, so no test can ever reach the
// real database.
const TEST_ENV = {
  MONGODB_URI: "mongodb://127.0.0.1:1/browser_tests",
  ADMIN_PASSWORD: "browser-tests-only",
  ADMIN_SESSION_SECRET: "browser-tests-only-not-a-real-secret-value",
  CRON_SECRET: "browser-tests-only",
};

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  // Generous limits, so a busy or slow machine does not fail good code.
  workers: 3,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
  },
  // Installed Chrome, which GitHub's runners also ship with, so there is no
  // separate browser to download.
  projects: [{ name: "chrome", use: { ...devices["Desktop Chrome"], channel: "chrome" } }],
  webServer: {
    command: `pnpm build && pnpm start --port ${PORT}`,
    url: BASE_URL,
    env: TEST_ENV,
    timeout: 180_000,
    // Never borrow a server that is already running: it could be using the
    // real database.
    reuseExistingServer: false,
  },
});
