import type { Page } from "@playwright/test";
import { expect, openHomepage, test } from "./site_test";

const NAME = "Alex Rivera";
const EMAIL = "alex@example.com";
const MESSAGE = "Hello from the browser tests.";

async function fillAndSend(page: Page) {
  await page.getByLabel("Name", { exact: true }).fill(NAME);
  await page.getByLabel("Email", { exact: true }).fill(EMAIL);
  await page.getByLabel("Message", { exact: true }).fill(MESSAGE);
  await page.getByRole("button", { name: "Send message" }).click();
}

test("an empty form explains what is missing and sends nothing", async ({ page }) => {
  let requests = 0;
  page.on("request", (request) => {
    if (request.url().endsWith("/api/contact")) requests += 1;
  });

  await openHomepage(page);
  await page.getByRole("button", { name: "Send message" }).click();

  await expect(page.getByText("Please enter your name.")).toBeVisible();
  await expect(page.getByText("Please enter your email.")).toBeVisible();
  await expect(page.getByText("Please enter a message.")).toBeVisible();
  await expect(page.getByLabel("Name", { exact: true })).toBeFocused();
  expect(requests).toBe(0);
});

test("a saved message is confirmed and the form is cleared", async ({ page }) => {
  let sent: unknown;
  await page.route("**/api/contact", async (route) => {
    sent = route.request().postDataJSON();
    await route.fulfill({ json: { ok: true } });
  });

  await openHomepage(page);
  await fillAndSend(page);

  await expect(page.getByText("Message received.")).toBeVisible();
  await expect(page.getByLabel("Message", { exact: true })).toHaveValue("");
  expect(sent).toEqual({ name: NAME, email: EMAIL, message: MESSAGE, company: "" });
});

test("a server failure is admitted and the message is kept", async ({ page }) => {
  await page.route("**/api/contact", (route) =>
    route.fulfill({ status: 500, json: { ok: false, error: "Something went wrong on our end." } }),
  );

  await openHomepage(page);
  await fillAndSend(page);

  await expect(page.getByText("Something went wrong on our end.")).toBeVisible();
  await expect(page.getByText("Message received.")).toHaveCount(0);
  await expect(page.getByLabel("Message", { exact: true })).toHaveValue(MESSAGE);
});

test("a dropped connection is admitted and the message is kept", async ({ page }) => {
  await page.route("**/api/contact", (route) => route.abort());

  await openHomepage(page);
  await fillAndSend(page);

  await expect(page.getByText("Network error. Please try again.")).toBeVisible();
  await expect(page.getByLabel("Message", { exact: true })).toHaveValue(MESSAGE);
});
