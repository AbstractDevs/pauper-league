import { expect, test } from "@playwright/test";

for (const colorScheme of ["light", "dark"] as const) {
  test(`artwork tiles and color bars work in ${colorScheme} mode`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto("season-1#archetypes");
    const tiles = page.locator(".archetype-card");
    await expect(tiles).toHaveCount(27);
    await expect(page.locator("#archetype-grid")).not.toContainText("Art by");
    const terror = page.getByRole("link", {
      name: "Dimir Terror",
      exact: true,
    });
    await terror.scrollIntoViewIfNeeded();
    await expect(terror.locator("img")).toBeVisible();
    await expect(
      terror.getByRole("img", { name: /Mana symbols:/ })
    ).toBeVisible();
    const unknown = page.getByRole("link", {
      name: "Dimir Poison",
      exact: true,
    });
    await expect(
      unknown.getByText("Colors unknown", { exact: true })
    ).toBeVisible();
    await expect(unknown.locator(".mana-segment")).toHaveCount(0);
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await terror.scrollIntoViewIfNeeded();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth
        )
      ).toBe(false);
      const box = await terror.boundingBox();
      const art = await terror.locator(".archetype-tile-art").boundingBox();
      expect(art!.width).toBeCloseTo(box!.width - 2, 0);
      expect(art!.width / art!.height).toBeCloseTo(16 / 8.7, 1);
    }
    await terror.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Dimir Terror"
    );
    await expect(page.locator(".archetype-art figcaption")).toContainText(
      "Art by"
    );
  });
}

test("failed artwork preserves tile titles, color bars and navigation", async ({
  page,
}) => {
  await page.route("**/cards/archetypes/**", (route) => route.abort());
  await page.goto("season-1#archetypes");
  const tile = page.getByRole("link", { name: "Dimir Terror", exact: true });
  await tile.scrollIntoViewIfNeeded();
  await expect(tile.locator(".archetype-tile-art img")).toHaveCount(0);
  await expect(tile.getByText("Artwork unavailable")).toBeVisible();
  await expect(tile.getByRole("img", { name: /Mana symbols:/ })).toBeVisible();
  await tile.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Dimir Terror"
  );
});

test("hover zoom stays inside the artwork and respects reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("season-1#archetypes");
  const tile = page.getByRole("link", { name: "Dimir Terror", exact: true });
  await tile.scrollIntoViewIfNeeded();
  const before = await tile.boundingBox();
  await tile.hover();
  const image = tile.locator("img");
  if (await page.evaluate(() => matchMedia("(hover: hover)").matches)) {
    await expect
      .poll(() =>
        image.evaluate((element) => getComputedStyle(element).transform)
      )
      .toBe("matrix(1.025, 0, 0, 1.025, 0, 0)");
  } else {
    await expect(image).toHaveCSS("transform", "none");
  }
  const after = await tile.boundingBox();
  expect(after!.width).toBe(before!.width);
  expect(after!.height).toBe(before!.height);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(image).toHaveCSS("transform", "none");
});
