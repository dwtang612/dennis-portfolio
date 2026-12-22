import { expect, test } from "./site_test";

test("the keep-alive route refuses callers without the secret", async ({ request }) => {
  expect((await request.get("/api/keep_alive")).status()).toBe(401);

  const wrongSecret = await request.get("/api/keep_alive", {
    headers: { Authorization: "Bearer wrong" },
  });
  expect(wrongSecret.status()).toBe(401);
});

test("the message dashboard sends strangers to the login page", async ({ page, context, baseURL }) => {
  await page.goto("/admin/messages");
  await expect(page).toHaveURL("/admin/login");

  // A made-up session cookie is no better than none.
  await context.addCookies([
    { name: "admin_session", value: `${Date.now()}.forged`, url: baseURL! },
  ]);
  await page.goto("/admin/messages");
  await expect(page).toHaveURL("/admin/login");
});

test("the contact API rejects bad input and quietly drops bots", async ({ request }) => {
  const invalid = await request.post("/api/contact", {
    data: { name: "", email: "not-an-email", message: "" },
  });
  expect(invalid.status()).toBe(400);

  // A filled honeypot is told it succeeded. The test database is unreachable,
  // so an ok here also proves that nothing tried to save it.
  const bot = await request.post("/api/contact", {
    data: { name: "Bot", email: "bot@example.com", message: "Spam", company: "Bot Inc" },
  });
  expect(bot.status()).toBe(200);
  expect(await bot.json()).toEqual({ ok: true });
});
