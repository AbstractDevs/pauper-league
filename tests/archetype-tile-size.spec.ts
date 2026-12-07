import { expect, test } from "@playwright/test";

for (const colorScheme of ["light", "dark"] as const) {
  test(`tile sizing works and persists in ${colorScheme} mode`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.emulateMedia({ colorScheme });
    await page.goto("season-1#archetypes");
    const large = page.getByRole("button", { name: "Large tiles" });
    const small = page.getByRole("button", { name: "Small tiles" });
    const grid = page.locator("#archetype-grid");
    await expect(large).toHaveAttribute("aria-pressed", "true");
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await large.click();
      const largeColumns = await grid.evaluate(
        (element) =>
          getComputedStyle(element).gridTemplateColumns.split(" ").length
      );
      await small.focus();
      await page.keyboard.press("Enter");
      await expect(small).toHaveAttribute("aria-pressed", "true");
      await expect(large).toHaveAttribute("aria-pressed", "false");
      const smallColumns = await grid.evaluate(
        (element) =>
          getComputedStyle(element).gridTemplateColumns.split(" ").length
      );
      if (width >= 768) expect(smallColumns).toBeGreaterThan(largeColumns);
      else expect(smallColumns).toBe(1);
      await expect(page.locator(".archetype-card")).toHaveCount(27);
      const rows = await page
        .locator(".archetype-card")
        .evaluateAll((tiles) => {
          const groups: Record<string, number[]> = {};
          for (const tile of tiles) {
            const box = tile.getBoundingClientRect();
            (groups[Math.round(box.top)] ??= []).push(box.height);
          }
          return Object.values(groups);
        });
      for (const heights of rows)
        expect(Math.max(...heights) - Math.min(...heights)).toBeLessThan(1);
      if (width === 1280) {
        const bottomGap = await page
          .getByRole("link", { name: "Grixis Affinity", exact: true })
          .evaluate(
            (tile) =>
              tile.getBoundingClientRect().bottom -
              tile
                .querySelector(".archetype-tile-counts")!
                .getBoundingClientRect().bottom
          );
        expect(bottomGap).toBeLessThanOrEqual(10);
      }
      await expect(
        page
          .getByRole("link", { name: "Dimir Poison", exact: true })
          .getByText("No artwork selected")
      ).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth
        )
      ).toBe(false);
      for (const control of [large, small])
        expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(
          44
        );
    }
    await page.getByRole("link", { name: "Dimir Terror", exact: true }).click();
    await page.getByRole("link", { name: "Back to deck archetypes" }).click();
    await expect(small).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await expect(small).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("html")).toHaveAttribute(
      "data-archetype-tile-size",
      "small"
    );
    await large.click();
    await page.reload();
    await expect(large).toHaveAttribute("aria-pressed", "true");
    expect(errors).toEqual([]);
  });
}

test("tile sizing works without storage and survives in-app navigation", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("Storage unavailable");
      },
    })
  );
  await page.goto("season-1#archetypes");
  const small = page.getByRole("button", { name: "Small tiles" });
  await small.click();
  await expect(small).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: "Dimir Terror", exact: true }).click();
  await page.getByRole("link", { name: "Back to deck archetypes" }).click();
  await expect(small).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Large tiles" })
  ).toHaveAttribute("aria-pressed", "true");
});

test("saved sizing applies before hydration and invalid preferences default to large", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (localStorage.getItem("pauper-archetype-tile-size") === null) {
      localStorage.setItem("pauper-archetype-tile-size", "small");
    }
  });
  await page.route("**/assets/*.js", (route) => route.abort());
  await page.goto("season-1#archetypes");
  await expect(page.locator("html")).toHaveAttribute(
    "data-archetype-tile-size",
    "small"
  );
  await page.evaluate(() =>
    localStorage.setItem("pauper-archetype-tile-size", "invalid")
  );
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute(
    "data-archetype-tile-size",
    "large"
  );
});
