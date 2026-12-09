import { expect, test } from "@playwright/test";

test("standings search preserves ranks and player pages survive direct navigation and refresh", async ({
  page,
  request,
  isMobile,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  expect((await page.goto("leaderboards"))?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Leaderboards"
  );
  await expect(page.locator("tbody tr")).toHaveCount(17);
  const nick = page.locator("tbody tr").filter({
    has: page.getByRole("link", { name: "Nick B", exact: true }),
  });
  if (isMobile) {
    await nick.getByRole("link", { name: "Nick B", exact: true }).click();
    const matchWinPercentage = page.getByText("Match win percentage", {
      exact: true,
    });
    await expect(
      matchWinPercentage.locator("xpath=following-sibling::dd")
    ).toHaveText("61.1%");
    await expect(page.getByText("61.1%", { exact: true })).toBeVisible();
    await page.getByRole("link", { name: "Back to leaderboards" }).click();
  } else {
    await expect(
      nick.getByRole("cell", { name: "61.1%", exact: true })
    ).toBeVisible();
  }
  const name = page.getByRole("link", { name: "Josh E", exact: true });
  const originalRank = await name
    .locator("xpath=../..")
    .locator("td")
    .first()
    .textContent();
  await page.getByRole("searchbox", { name: "Find a player" }).fill("jOsH");
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await expect(page.locator("tbody tr td").first()).toHaveText(originalRank!);
  await page.getByRole("searchbox").fill("not a participant");
  await expect(page.getByText("No players match your search.")).toBeVisible();
  await page.getByRole("searchbox").fill("Josh");
  await name.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Josh E");
  await expect(
    page.getByRole("heading", { name: "Full season", exact: true })
  ).toBeVisible();
  await expect(
    page.getByText("Counts toward leaderboard", { exact: true })
  ).toHaveCount(5);
  await expect(page).toHaveURL(/\/players\/josh-e\?view=season-1$/);
  const url = page.url();
  expect((await page.reload())?.status()).toBe(200);
  expect((await request.get(url))?.status()).toBe(200);
  await page.getByRole("link", { name: "Back to leaderboards" }).click();
  await page
    .getByText("How provisional scoring works", { exact: true })
    .click();
  await expect(
    page.getByText(/Match win percentage counts a draw as half a win/)
  ).toBeVisible();
  expect((await request.get("players/unknown"))?.status()).toBe(404);
  expect(errors).toEqual([]);
});

test("standings and player results work at phone and desktop widths in both themes", async ({
  page,
}) => {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    for (const [width, columns] of [
      [320, 3],
      [390, 3],
      [430, 4],
      [530, 5],
      [640, 6],
      [740, 7],
      [900, 8],
      [1280, 8],
    ] as const) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("leaderboards");
      await expect(page.locator("html")).toHaveAttribute(
        "data-theme",
        colorScheme
      );
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth
        )
      ).toBe(true);
      const firstName = page.locator("tbody th").first();
      await expect(page.locator("thead th:visible")).toHaveCount(columns);
      const headers = [
        "Rank",
        "Player",
        "Points",
        "Events",
        "Match record",
        "Match win %",
        "Game record",
        "Game win %",
      ];
      await expect(page.locator("thead th:visible")).toHaveText(
        headers.slice(0, columns)
      );
      await expect(
        page.locator("tbody tr").first().locator("th:visible, td:visible")
      ).toHaveCount(columns);
      for (const cell of await page
        .locator("tbody tr")
        .first()
        .locator("th:visible, td:visible")
        .all()) {
        const box = await cell.boundingBox();
        expect(box!.x).toBeGreaterThanOrEqual(0);
        expect(box!.x + box!.width).toBeLessThanOrEqual(width);
      }
      await expect(
        page.getByRole("link", { name: "Brenden B", exact: true })
      ).toBeInViewport();
      // Long names must wrap inside their cell without widening the page.
      await firstName.locator("a").evaluate((element) => {
        element.textContent = "A very long participant display name";
      });
      expect(
        await firstName.evaluate(
          (element) => element.scrollWidth <= element.clientWidth
        )
      ).toBe(true);
      await page.getByRole("searchbox").fill("Lily");
      await page.getByRole("link", { name: "Lily M", exact: true }).click();
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        "Lily M"
      );
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth
        )
      ).toBe(true);
      await expect(
        page.getByText("Counts toward leaderboard", { exact: true })
      ).toHaveCount(1);
    }
  }
});

test("every column sorts in both directions without changing ranks, including keyboard sorting on phones", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("leaderboards");
  await expect(
    page.getByRole("columnheader", { name: "Rank", exact: true })
  ).toHaveAttribute("aria-sort", "ascending");
  const ranks = await page
    .locator("tbody tr")
    .evaluateAll((rows) =>
      Object.fromEntries(
        rows.map((row) => [
          row.querySelector("a")!.textContent,
          row.querySelector("td")!.textContent,
        ])
      )
    );
  for (const [index, label] of [
    "Rank",
    "Player",
    "Points",
    "Events",
    "Match record",
    "Match win %",
    "Game record",
    "Game win %",
  ].entries()) {
    await page.reload();
    const header = page.getByRole("columnheader", { name: label, exact: true });
    const button = page.getByRole("button", { name: label, exact: true });
    for (const direction of label === "Player"
      ? ["ascending", "descending"]
      : ["descending", "ascending"]) {
      await button.click();
      await expect(header).toHaveAttribute("aria-sort", direction);
      const values = await page
        .locator("tbody tr")
        .evaluateAll(
          (rows, i) => rows.map((row) => row.children[i]!.textContent!.trim()),
          index
        );
      if (label === "Player") {
        const names = await page.locator("tbody th a").allTextContents();
        expect(names).toEqual(
          [...names].sort((a, b) =>
            direction === "ascending" ? a.localeCompare(b) : b.localeCompare(a)
          )
        );
      } else {
        const numbers = values.map((value) => Number.parseFloat(value));
        expect(numbers).toEqual(
          [...numbers].sort((a, b) =>
            direction === "ascending" ? a - b : b - a
          )
        );
      }
      expect(
        await page
          .locator("tbody tr")
          .evaluateAll((rows) =>
            Object.fromEntries(
              rows.map((row) => [
                row.querySelector("a")!.textContent,
                row.querySelector("td")!.textContent,
              ])
            )
          )
      ).toEqual(ranks);
    }
  }
  await page.setViewportSize({ width: 320, height: 900 });
  const playerSort = page.getByRole("button", { name: "Player", exact: true });
  await playerSort.focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("columnheader", { name: "Player", exact: true })
  ).toHaveAttribute("aria-sort", "ascending");
  await page.getByRole("searchbox").fill("Sam");
  await expect(page.locator("tbody th a")).toHaveText(["Sam D", "Sam E"]);
  await page.getByRole("button", { name: "Rank", exact: true }).click();
  await expect(page.locator("tbody th a")).toHaveText(["Sam E", "Sam D"]);
});

test("view chips preserve bookmarkable lifetime and season context, including the upcoming season", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("leaderboards");
  const views = page.getByRole("navigation", { name: "Leaderboard views" });
  await expect(
    views.getByRole("link", { name: "Season 1", exact: true })
  ).toHaveAttribute("aria-current", "page");
  await views.getByRole("link", { name: "Lifetime", exact: true }).click();
  await expect(page).toHaveURL(/view=lifetime/);
  const josh = page.getByRole("link", { name: "Josh E", exact: true });
  await expect(josh.locator("xpath=../..").locator("td").nth(1)).toHaveText(
    "37"
  );
  await josh.click();
  await expect(
    page.getByRole("heading", { name: "Lifetime statistics", exact: true })
  ).toBeVisible();
  await expect(
    page.getByText("Counts toward leaderboard", { exact: true })
  ).toHaveCount(7);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Lifetime statistics", exact: true })
  ).toBeVisible();
  await page.getByRole("link", { name: "Back to leaderboards" }).click();
  await expect(
    views.getByRole("link", { name: "Lifetime", exact: true })
  ).toHaveAttribute("aria-current", "page");
  await views
    .getByRole("link", { name: "Current Season", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Season 2 has not yet begun." })
  ).toBeVisible();
  await expect(page.getByRole("table")).toHaveCount(0);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Season 2 has not yet begun." })
  ).toBeVisible();
  await views.getByRole("link", { name: "Season 1", exact: true }).click();
  await expect(josh.locator("xpath=../..").locator("td").nth(1)).toHaveText(
    "31"
  );
  await page.goBack();
  await expect(
    page.getByRole("heading", { name: "Season 2 has not yet begun." })
  ).toBeVisible();
  await page.goto("leaderboards?view=season-2");
  await expect(
    page.getByRole("heading", { name: "Season 2 has not yet begun." })
  ).toBeVisible();
  expect(errors).toEqual([]);
});
