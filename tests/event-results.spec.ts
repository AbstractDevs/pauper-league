import { expect, test, type Page } from "@playwright/test";

async function expectNoPageOverflow(page: Page) {
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
}

for (const colorScheme of ["light", "dark"] as const) {
  test(`final standings and round results in ${colorScheme}`, async ({
    page,
    isMobile,
  }) => {
    await page.emulateMedia({ colorScheme });
    if (isMobile) await page.setViewportSize({ width: 390, height: 844 });

    await page.goto("season-1#events");
    await page.getByRole("link", { name: /Pauper League - June/ }).click();
    await expect(page).toHaveURL(/events\/1$/);
    const eventSection = page.getByRole("region", {
      name: "2026.06.06 Pauper League - June '26",
    });
    await expect(eventSection.getByRole("heading", { level: 1 })).toHaveText(
      "2026.06.06 Pauper League - June '26"
    );
    await expect(
      page.getByRole("link", { name: "Back to season events" })
    ).toHaveCount(0);
    const standings = page.getByRole("region", {
      name: "Final standings table",
    });
    await expect(
      page.getByText(
        "Records show wins–losses–draws. Win percentages exclude draws."
      )
    ).toHaveCount(0);
    const rows = standings
      .getByRole("row")
      .filter({ has: page.getByRole("rowheader") });
    await expect(rows.locator(".event-place")).toHaveText(
      Array.from({ length: 9 }, (_, index) => String(index + 1))
    );
    const nick = rows.filter({
      has: page.getByRole("link", { name: "Nick B", exact: true }),
    });
    if (isMobile) await page.setViewportSize({ width: 844, height: 390 });
    await expect(nick.locator(".event-win-rate:visible")).toHaveText([
      "83.3%",
      "62.5%",
    ]);
    await expect(nick.locator(".event-opponent-win-rate")).toHaveText("40.7%");
    await expect(
      rows.first().locator(".event-win-rate:visible").first()
    ).toHaveText("100.0%");
    if (isMobile) await page.setViewportSize({ width: 390, height: 844 });
    await expect(
      rows.first().getByText("Trophy for a 3–0 finish")
    ).toBeAttached();
    const roundResults = page.getByRole("region", { name: "Round Results" });
    await expect(
      page.getByRole("heading", { name: "Round Results" })
    ).toHaveCount(0);
    const round = roundResults.getByRole("region", { name: "Round 1" });
    const matchGrid = round.getByRole("list");
    const matchup = round.getByRole("listitem").filter({ hasText: "Sam E" });
    const players = matchup.locator(".match-player");
    await expect(players.locator(".match-identity")).toHaveText([
      /Sam E\s*\|\s*Boros Synthesizer/,
      /Jens H\s*\|\s*UWx Familiar/,
    ]);
    const byeDeck = round
      .getByRole("listitem")
      .filter({ hasText: "Bye" })
      .getByRole("link", { name: "Grixis Affinity" });
    await expect(roundResults.getByRole("heading", { level: 2 })).toHaveText([
      "Round 1",
      "Round 2",
      "Round 3",
    ]);
    const bye = roundResults
      .getByRole("listitem")
      .filter({ hasText: "Bye" })
      .first();
    await expect(bye).toBeVisible();
    await expect(bye.locator(".match-player")).toHaveCount(1);
    const byeOpponent = bye.getByText("Bye", { exact: true });
    const byeScore = bye.locator(".match-score");
    await expect(byeScore).toHaveText("-");
    const drawnMatch = round
      .getByRole("listitem")
      .filter({ hasText: "Match draw · 1 game drawn" });
    const drawNote = drawnMatch.locator(".match-result + .match-note");
    await expect(drawNote).toHaveText("Match draw · 1 game drawn");
    await expect(drawNote).toHaveCSS("border-top-width", "1px");
    for (const match of [matchup, drawnMatch]) {
      const artwork = match.locator(".archetype-icon").first();
      await expect(match).toHaveCSS("border-radius", "0px");
      await expect(match.locator(".match-result")).toHaveCSS("padding", "0px");
      await expect(artwork).toHaveCSS("border-radius", "0px");
      await expect(artwork).toHaveCSS("width", "56px");
      await expect(artwork).toHaveCSS("height", "56px");
    }

    const winner = rows.first();
    const artworkLink = winner.getByRole("link", {
      name: "UWx Familiar archetype (artwork)",
    });
    await expect(artworkLink).toHaveAttribute(
      "href",
      /archetypes\/uwx-familiar$/
    );
    const artwork = artworkLink.locator(".archetype-icon");
    await expect(artwork).toHaveCSS("border-radius", "0px");
    expect(
      await artwork.evaluate((image) => {
        const row = image.closest("tr")!.getBoundingClientRect();
        const art = image.getBoundingClientRect();
        return (
          Math.abs(row.left - art.left) <= 1 &&
          Math.abs(row.height - art.height) <= 1
        );
      })
    ).toBe(true);
    const decklist = winner.getByRole("link", {
      name: /captured decklist/,
    });
    await expect(decklist).toHaveAccessibleName(
      "UWx Familiar (captured decklist)"
    );
    await expect(
      winner
        .getByRole("cell")
        .filter({ hasText: "UWx Familiar" })
        .getByRole("link")
    ).toHaveCount(1);
    if (isMobile) {
      await expect(byeOpponent).toHaveCSS("grid-row-start", "2");
      await expect(byeScore).toHaveCSS("grid-column-start", "2");
      await expect(matchGrid).toHaveCSS("grid-template-columns", /^\S+$/);
      await expect(players.last()).toHaveCSS("flex-direction", "row");
      await expect(standings.getByRole("columnheader")).toHaveText([
        "Deck artwork",
        "Place",
        "Player",
        "Deck",
        "Event points",
        "Match record",
        "Match win %",
        "Opponent win %",
        "Game record",
        "Game win %",
      ]);
      await expectNoPageOverflow(page);
      await page.setViewportSize({ width: 320, height: 720 });
      // The public fixture uses abbreviated player names. Stress the same row with unbroken text.
      await winner
        .getByRole("link", { name: "Jens H", exact: true })
        .evaluate((link) => {
          link.textContent = "Extraordinarilylongplayername H";
        });
      await decklist.getByText("UWx Familiar").evaluate((label) => {
        label.firstChild!.textContent = "Extraordinarilylongarchetypename";
      });
      await expect(
        winner.getByRole("link", {
          name: "Extraordinarilylongarchetypename (captured decklist)",
        })
      ).toBeVisible();
      expect((await decklist.boundingBox())?.height).toBeGreaterThanOrEqual(44);
      expect(
        await standings.evaluate((region) => region.scrollWidth)
      ).toBeGreaterThan(
        await standings.evaluate((region) => region.clientWidth)
      );
      await expectNoPageOverflow(page);
      await artworkLink.tap();
      await expect(page).toHaveURL(/archetypes\/uwx-familiar$/);
      await page.goBack();
      await decklist.tap();
      await expect(page).toHaveURL(/decks\/1:6$/);
      await page.goBack();

      await page.setViewportSize({ width: 844, height: 390 });
      await expect(matchGrid).toHaveCSS("grid-template-columns", /^\S+ \S+$/);
      await expect(players.first()).toHaveCSS("flex-direction", "row");
      await expect(players.last()).toHaveCSS("flex-direction", "row");
      await byeDeck.tap();
      await expect(page).toHaveURL(/archetypes\/grixis-affinity$/);
      await page.goBack();
      await expect(standings.getByRole("columnheader")).toHaveCount(10);
      expect(await standings.evaluate((region) => region.scrollWidth)).toBe(
        await standings.evaluate((region) => region.clientWidth)
      );
      await page.setViewportSize({ width: 568, height: 320 });
      await expect(matchGrid).toHaveCSS("grid-template-columns", /^\S+$/);
      await expect(standings.getByRole("columnheader")).toHaveCount(10);
      await standings.focus();
      await expect(standings).toBeFocused();
      await page.keyboard.press("ArrowRight");
      await expect
        .poll(() => standings.evaluate((region) => region.scrollLeft))
        .toBeGreaterThan(0);
      await expectNoPageOverflow(page);
    } else {
      await expect(byeOpponent).toHaveCSS("grid-column-start", "4");
      await expect(byeScore).toHaveCSS("grid-column", "2 / 4");
      await expect(matchGrid).toHaveCSS("grid-template-columns", /^\S+ \S+$/);
      await expect(players.first()).toHaveCSS("flex-direction", "row");
      await expect(players.last()).toHaveCSS("flex-direction", "row-reverse");
      await expect(standings.getByRole("columnheader")).toHaveText([
        "Deck artwork",
        "Place",
        "Player",
        "Deck",
        "Event points",
        "Match record",
        "Match win %",
        "Opponent win %",
        "Game record",
        "Game win %",
      ]);
      await expectNoPageOverflow(page);
      await standings.focus();
      for (const button of await standings.getByRole("button").all()) {
        await page.keyboard.press("Tab");
        await expect(button).toBeFocused();
      }
      await page.keyboard.press("Tab");
      await expect(artworkLink).toBeFocused();
      await expect(artworkLink).toHaveCSS("outline-offset", "-3px");
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(/archetypes\/uwx-familiar$/);
      await page.goBack();
      await decklist.focus();
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(/decks\/1:6$/);
      await page.goBack();
      await byeDeck.focus();
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(/archetypes\/grixis-affinity$/);
    }

    await page.route("**/cards/archetypes/**", (route) => route.abort());
    expect((await page.goto("events/10"))?.status()).toBe(200);
    const missing = standings.getByRole("row").filter({ hasText: "Nick A" });
    const archetypeLink = missing.getByRole("link", {
      name: "Gruul Eldrazi",
      exact: true,
    });
    await expect(archetypeLink).toBeVisible();
    await expect(
      missing.getByRole("link", {
        name: "captured decklist",
        exact: false,
      })
    ).toHaveCount(0);
    await expect(
      missing.getByRole("link", { name: "Gruul Eldrazi archetype (artwork)" })
    ).toHaveAttribute("href", /archetypes\/gruul-eldrazi$/);
    await expect(missing.locator(".archetype-icon-fallback")).toBeVisible();
    await archetypeLink.click();
    await expect(page).toHaveURL(/archetypes\/gruul-eldrazi$/);
  });

  test(`sorts Event standings by every column in ${colorScheme}`, async ({
    page,
    isMobile,
  }) => {
    await page.emulateMedia({ colorScheme });
    if (isMobile) await page.setViewportSize({ width: 320, height: 720 });
    await page.goto("events/1");

    const standings = page.getByRole("region", {
      name: "Final standings table",
    });
    const placement = standings.locator("td.event-place");
    const defaultOrder = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    const place = standings.getByRole("columnheader", { name: "Place" });
    const scrollHint = page.getByText(
      "Scroll the table to see more statistics."
    );
    await expect(place).toHaveAttribute("aria-sort", "ascending");
    await expect(placement).toHaveText(defaultOrder.map(String));
    if (isMobile) await expect(scrollHint).toBeVisible();
    else await expect(scrollHint).toBeHidden();

    if (isMobile) {
      await standings.focus();
      for (const button of await standings.getByRole("button").all()) {
        await page.keyboard.press("Tab");
        await expect(button).toBeFocused();
        expect(
          await button.evaluate((element) => {
            const rect = element.getBoundingClientRect();
            const center = document.elementFromPoint(
              rect.left + rect.width / 2,
              rect.top + rect.height / 2
            );
            return element.contains(center);
          })
        ).toBe(true);
      }
    }

    const columns = [
      {
        label: "Place",
        descending: [9, 8, 7, 6, 5, 4, 3, 2, 1],
        ascending: defaultOrder,
      },
      {
        label: "Player",
        ascending: [8, 5, 6, 3, 4, 1, 9, 2, 7],
        descending: [7, 2, 9, 1, 4, 3, 6, 5, 8],
      },
      {
        label: "Deck",
        ascending: [8, 7, 3, 5, 2, 9, 6, 1, 4],
        descending: [4, 1, 6, 9, 2, 5, 3, 7, 8],
      },
      {
        label: "Event points",
        descending: defaultOrder,
        ascending: [7, 8, 9, 4, 5, 6, 3, 2, 1],
      },
      {
        label: "Match record",
        descending: defaultOrder,
        ascending: [7, 8, 9, 4, 5, 6, 3, 2, 1],
      },
      {
        label: "Match win %",
        descending: defaultOrder,
        ascending: [7, 8, 9, 4, 5, 6, 3, 2, 1],
      },
      {
        label: "Opponent win %",
        descending: [7, 4, 5, 8, 6, 9, 2, 3, 1],
        ascending: [1, 3, 2, 6, 9, 8, 5, 4, 7],
      },
      {
        label: "Game record",
        descending: [1, 2, 4, 5, 3, 7, 9, 6, 8],
        ascending: [8, 6, 7, 9, 3, 4, 5, 2, 1],
      },
      {
        label: "Game win %",
        descending: [1, 2, 3, 4, 5, 6, 7, 9, 8],
        ascending: [8, 6, 7, 9, 3, 4, 5, 2, 1],
      },
    ];
    for (const column of columns) {
      const header = standings.getByRole("columnheader", {
        name: column.label,
        exact: true,
      });
      const button = header.getByRole("button");
      const directions =
        column.label === "Player" || column.label === "Deck"
          ? (["ascending", "descending"] as const)
          : (["descending", "ascending"] as const);
      for (const direction of directions) {
        if (isMobile) await button.tap();
        else await button.press("Enter");
        await expect(header).toHaveAttribute("aria-sort", direction);
        await expect(standings.locator("[aria-sort]")).toHaveCount(1);
        await expect(placement).toHaveText(column[direction].map(String));
      }
    }
    if (isMobile) {
      expect(
        await standings.evaluate((region) => region.scrollLeft)
      ).toBeGreaterThan(0);
      const firstPlayer = standings
        .getByRole("rowheader")
        .first()
        .getByRole("link");
      await expect(firstPlayer).toBeInViewport({ ratio: 1 });
      await expect(firstPlayer).toHaveText("Alex L");
    }
    await expectNoPageOverflow(page);
  });
}
