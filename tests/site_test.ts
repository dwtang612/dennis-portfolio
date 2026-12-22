import { test as base, expect, type Page } from "@playwright/test";

// Every test gets a page that cannot reach outside services: analytics is
// stubbed (the script only exists on Vercel), and any contact submission a
// test did not explicitly fake is blocked.
export const test = base.extend({
  page: async ({ page }, runTest) => {
    await page.route("**/_vercel/**", (route) =>
      route.fulfill({ contentType: "text/javascript", body: "" }),
    );
    await page.route("**/api/contact", (route) => route.abort());
    await runTest(page);
  },
});

// Opens the homepage and waits until it responds to clicks. The page arrives
// as finished HTML and becomes interactive a moment later; the hero's clock
// only shows a time once that has happened, so it doubles as the signal.
export async function openHomepage(page: Page) {
  await page.goto("/");
  await expect(page.getByText(/^\d{2}:\d{2}\s[AP]M PT$/)).toBeVisible();
}

export { expect };
