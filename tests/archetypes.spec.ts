import { expect, test } from "@playwright/test";
import { archetypes } from "../app/domain/archetype";

test("all archetype URLs are directly available and survive refresh", async ({
  page,
  request,
}) => {
  for (const archetype of archetypes) {
    const response = await request.get(`archetypes/${archetype.id}`);
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain(archetype.name);
  }
  await page.goto("archetypes/gruul-eldrazi");
  expect((await page.reload())?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Gruul Eldrazi"
  );
  expect((await request.get("archetypes/unknown")).status()).toBe(404);
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`archetype navigation and captured decklists in ${colorScheme}`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.emulateMedia({ colorScheme });
    await page.goto("season-1#archetypes");
    await page.getByRole("link", { name: /Grixis Affinity/ }).click();
    await expect(page.locator(".archetype-pilots a")).toHaveText([
      "Alex M",
      "Ben B",
      "Josh E",
      "Tanner B",
    ]);
    const decklist = page
      .getByRole("link", { name: /View captured decklist/ })
      .first();
    await decklist.focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("heading", { name: /Main deck/ })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Sideboard/ })
    ).toBeVisible();
    await expect(
      page.getByText(/may differ from the deck played/)
    ).toBeVisible();
    await page
      .getByRole("link", { name: "All Grixis Affinity entries" })
      .click();
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth
        )
      ).toBe(false);
    }
    await page
      .locator(".archetype-pilots")
      .getByRole("link", { name: "Josh E" })
      .click();
    await expect(page).toHaveURL(/view=season-1$/);
    await page
      .getByRole("link", { name: "Grixis Affinity", exact: true })
      .click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Grixis Affinity"
    );
    await page.getByRole("link", { name: "Back to deck archetypes" }).click();
    await expect(page).toHaveURL(/season-1#archetypes$/);
    await page.getByRole("link", { name: /Dimir Poison/ }).click();
    await expect(page.locator(".archetype-pilots a")).toHaveText(["Dan C"]);
    await expect(page.getByText(/Decklist missing/)).toBeVisible();
    await expect(
      page.getByRole("link", { name: /View captured decklist/ })
    ).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}
