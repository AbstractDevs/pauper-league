import { expect, test } from "@playwright/test";
import { Schema } from "effect";
import source from "../app/data/history-1.json" with { type: "json" };
import { History } from "../app/domain/history";

const history = Schema.decodeUnknownSync(History)(source);

test("every captured registration has a distinct static decklist URL", async ({
  request,
}) => {
  const ids = new Set<string>();
  for (const event of history.events) {
    const eventResponse = await request.get(`events/${event.id}`);
    expect(eventResponse.status()).toBe(200);
    const eventHTML = await eventResponse.text();
    for (const registration of event.registrations) {
      if (registration.deck.status !== "captured") continue;
      const { id } = registration.deck.snapshot;
      expect(ids.has(id)).toBe(false);
      ids.add(id);
      expect(eventHTML).toContain(`/decks/${id}"`);
      const response = await request.get(`decks/${id}`);
      expect(response.status()).toBe(200);
      expect(await response.text()).toContain(registration.playerName);
    }
  }
  expect((await request.get("decks/unknown")).status()).toBe(404);
  expect((await request.get("events/unknown")).status()).toBe(404);
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`event, player, and card preview in ${colorScheme}`, async ({
    page,
    browserName,
    isMobile,
  }) => {
    await page.emulateMedia({ colorScheme });
    await page.route("https://cards.scryfall.io/**", (route) =>
      route.fulfill({
        contentType: "image/svg+xml",
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="488" height="680"><rect width="488" height="680" fill="green"/></svg>',
      })
    );
    await page.addInitScript(() => {
      document.addEventListener("focusin", (event) => {
        if (!(event.target instanceof HTMLElement)) return;
        const dialog = event.target.closest("dialog");
        const labelId = dialog?.getAttribute("aria-labelledby");
        if (dialog && labelId && !dialog.hasAttribute("data-name-at-focus"))
          dialog.setAttribute(
            "data-name-at-focus",
            document.getElementById(labelId)?.textContent ?? ""
          );
      });
    });
    await page.goto("season-1#events");
    await page.getByRole("link", { name: /Pauper League - June/ }).click();
    const result = page.getByRole("row").filter({ hasText: "Jens H" });
    await result
      .getByRole("link", { name: "UWx Familiar (captured decklist)" })
      .click();
    await expect(page).toHaveURL(/decks\/1:6$/);
    expect((await page.reload())?.status()).toBe(200);
    await expect(
      page.getByRole("heading", { name: /^Main deck/ })
    ).toBeVisible();
    const card = page.getByRole("button", { name: /Archaeomancer/ });
    const secondCard = page
      .getByRole("button", { name: /Mulldrifter/ })
      .first();

    if (isMobile) {
      await page.setViewportSize({ width: 320, height: 720 });
      await expect(
        page.getByRole("complementary", { name: "Card preview" })
      ).toBeHidden();
      await card.tap();
    } else {
      const rail = page.getByRole("complementary", { name: "Card preview" });
      await card.hover();
      await expect(
        rail.getByRole("img", { name: "Archaeomancer card" })
      ).toBeVisible();
      await secondCard.focus();
      await expect(
        rail.getByRole("img", { name: "Mulldrifter card" })
      ).toBeVisible();
      await card.focus();
      await page.keyboard.press("Enter");
    }
    const preview = page.getByRole("dialog", { name: "Archaeomancer" });
    const close = preview.getByRole("button", { name: "Close" });
    await expect(
      preview.getByRole("img", { name: "Archaeomancer card" })
    ).toBeVisible();
    await expect(
      preview.getByRole("link", { name: "View on Scryfall" })
    ).toBeVisible();
    await expect(close).toBeFocused();
    await expect(preview).toHaveAttribute(
      "data-name-at-focus",
      "Archaeomancer"
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth)
    ).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
    if (isMobile) await close.tap();
    else await page.keyboard.press("Escape");
    await expect(preview).toBeHidden();
    if (!isMobile && browserName === "chromium")
      await expect(card).toBeFocused();

    await page.unroute("https://cards.scryfall.io/**");
    await page.route("https://cards.scryfall.io/**", (route) => route.abort());
    await page.route("https://svgs.scryfall.io/**", (route) => route.abort());
    await page.reload();
    await expect(card.locator(".deck-mana-fallback")).toHaveText([
      "2",
      "U",
      "U",
    ]);
    await secondCard.click();
    await expect(
      page.getByRole("dialog").getByText("Card image unavailable.")
    ).toBeVisible();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Close" })
      .click();
    await expect(secondCard).toBeVisible();

    await page.getByRole("link", { name: "Jens H", exact: true }).click();
    const june = page
      .getByRole("article")
      .filter({ hasText: "Pauper League - June" });
    await june.getByRole("link", { name: /View captured decklist/ }).click();
    await expect(page).toHaveURL(/decks\/1:6$/);
  });
}
