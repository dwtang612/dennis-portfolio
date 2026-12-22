import { projects } from "../data/projects";
import { expect, test } from "./site_test";

const PAGES = [
  "/",
  "/journey",
  "/projects",
  "/experiments/particles",
  ...projects.map((project) => `/projects/${project.slug}`),
];

for (const path of PAGES) {
  test(`${path} loads cleanly and fits a phone`, async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") problems.push(message.text());
    });
    page.on("pageerror", (error) => problems.push(error.message));

    await page.setViewportSize({ width: 375, height: 812 });
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const sidewaysScroll = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(sidewaysScroll).toBe(0);
    expect(problems).toEqual([]);
  });
}

test("old addresses still lead somewhere", async ({ page }) => {
  await page.goto("/about");
  await expect(page).toHaveURL("/journey");
  await page.goto("/contact");
  await expect(page).toHaveURL("/#contact");
});
