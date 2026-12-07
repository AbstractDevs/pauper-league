import { expect, test } from "@playwright/test";

test("public pages render, navigate, and refresh on a static server", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const home = await page.goto("./");
  expect(home?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Abstract Pauper League"
  );
  await page.getByRole("link", { name: "View Season 1", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Season 1" })).toBeVisible();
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
  const direct = await page.goto("season-1");
  expect(direct?.status()).toBe(200);
  await expect(
    page.getByRole("heading", { name: "Deck archetypes" })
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

test("theme follows the system until chosen, then persists across pages and reloads", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("./");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Toggle color theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("link", { name: "View Season 1", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Toggle color theme" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("theme switching works when storage is blocked", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("Storage unavailable");
      },
    });
  });
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("./");
  await page.getByRole("button", { name: "Toggle color theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("hero summary links open the relevant league pages and sections", async ({
  page,
}) => {
  for (const { name, heading } of [
    { name: "7 events", heading: "Events" },
    { name: "17 players", heading: "Leaderboards" },
    { name: "27 archetypes", heading: "Deck archetypes" },
    { name: "75 matches", heading: "Events" },
  ]) {
    await page.goto("./");
    await page.getByRole("link", { name, exact: true }).click();
    await expect(
      page.getByRole("heading", { name: heading, exact: true })
    ).toBeInViewport();
  }
});

test("summary labels stay inside their links across responsive widths", async ({
  page,
}) => {
  for (const width of [320, 390, 701, 768, 900, 1024, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("./");
    for (const link of await page.locator(".summary-link").all()) {
      const box = await link.boundingBox();
      const label = await link.locator(".summary-label").boundingBox();
      expect(box).not.toBeNull();
      expect(label).not.toBeNull();
      if (box && label) {
        expect(
          label.x + label.width,
          `label at ${width}px`
        ).toBeLessThanOrEqual(box.x + box.width);
      }
    }
  }
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`renumbered season links retain history in ${colorScheme} mode`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    for (const path of ["season-0", "season-1"]) {
      expect((await page.goto(path))?.status()).toBe(200);
      await expect(
        page.getByRole("heading", { name: "Season 1", exact: true })
      ).toBeVisible();
      await expect(page.getByRole("row")).toHaveCount(8);
    }
    for (const view of ["season-0", "season-1"]) {
      await page.goto(`leaderboards?view=${view}`);
      await page.getByRole("link", { name: "Josh E", exact: true }).click();
      await expect(page).toHaveURL(/view=season-1$/);
      await page.getByRole("link", { name: "Back to leaderboards" }).click();
      await expect(
        page.getByRole("link", { name: "Season 1", exact: true }).last()
      ).toHaveAttribute("aria-current", "page");
    }
    for (const view of ["current", "season-2"]) {
      await page.goto(`leaderboards?view=${view}`);
      await expect(
        page.getByRole("heading", { name: "Season 2 has not yet begun." })
      ).toBeVisible();
      await expect(page.getByRole("table")).toHaveCount(0);
    }
  });
}
