import { expect, test } from "@playwright/test";

test("public pages render, navigate, and refresh on a static server", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const home = await page.goto("./");
  expect(home?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Common cards."
  );
  await page
    .getByRole("link", { name: "Explore Season 0", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Our first chapter." })
  ).toBeVisible();
  const refresh = await page.reload();
  expect(refresh?.status()).toBe(200);
  await expect(page.getByRole("table")).toBeVisible();
  await expect(page.getByRole("row")).toHaveCount(8);
  expect(errors).toEqual([]);
  const overflows = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  expect(overflows).toBe(false);
});

test("direct detail links, images, and unknown paths behave honestly", async ({
  page,
  request,
}) => {
  const direct = await page.goto("season-0");
  expect(direct?.status()).toBe(200);
  await expect(
    page.getByRole("heading", { name: "Room for every idea." })
  ).toBeVisible();
  await page.goto("./");
  for (const image of await page.locator("img").all()) {
    await expect(image).toBeVisible();
    expect(
      await image.evaluate(
        (element: HTMLImageElement) =>
          element.complete && element.naturalWidth > 0
      )
    ).toBe(true);
  }
  const missing = await request.get("not-a-real-page");
  expect(missing.status()).toBe(404);
});

test("keyboard users can skip navigation", async ({ page }) => {
  await page.goto("./");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" })
  ).toBeFocused();
});
