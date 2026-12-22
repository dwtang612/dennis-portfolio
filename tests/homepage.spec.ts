import { homeTechGroups } from "../data/skills";
import { projects } from "../data/projects";
import { expect, openHomepage, test } from "./site_test";

test("project rows open one at a time, by mouse and by keyboard", async ({ page }) => {
  await openHomepage(page);
  const [first, second] = projects;
  const firstRow = page.getByRole("button", { name: first.title });
  const secondRow = page.getByRole("button", { name: second.title });

  await expect(firstRow).toHaveAttribute("aria-expanded", "true");
  await expect(secondRow).toHaveAttribute("aria-expanded", "false");

  // The summary is part of the click target, not just the title.
  await page.getByText(second.tagline!, { exact: true }).click();
  await expect(secondRow).toHaveAttribute("aria-expanded", "true");
  await expect(firstRow).toHaveAttribute("aria-expanded", "false");

  await firstRow.focus();
  await page.keyboard.press("Enter");
  await expect(firstRow).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Space");
  await expect(firstRow).toHaveAttribute("aria-expanded", "false");
});

test("Tab reaches the open row's case study link and skips closed ones", async ({ page }) => {
  await openHomepage(page);
  const row = (index: number) => page.getByRole("button", { name: projects[index].title });
  const openLink = page.locator(`#projects a[href="/projects/${projects[0].slug}"]`);

  await row(0).focus();
  await page.keyboard.press("Tab");
  await expect(openLink).toBeFocused();

  // The second row is closed, so its own link is passed over.
  await page.keyboard.press("Tab");
  await expect(row(1)).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(row(2)).toBeFocused();

  await openLink.click();
  await expect(page).toHaveURL(`/projects/${projects[0].slug}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(projects[0].title);
});

test("choosing a technology updates the readout", async ({ page }) => {
  await openHomepage(page);
  const tech = homeTechGroups[1].items[0];
  const button = page.getByRole("button", { name: tech.name, exact: true });
  await expect(page.getByText(tech.blurb)).toHaveCount(0);
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText(tech.blurb)).toBeVisible();
});
