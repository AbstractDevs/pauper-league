import { expect, test } from "@playwright/test";

test("matchups show complete head-to-head records and preserve the profile view", async ({
  page,
}) => {
  await page.goto("players/josh-e?view=lifetime");
  await expect(
    page.getByRole("heading", { name: "Lifetime statistics" })
  ).toBeVisible();
  const chart = page.getByRole("region", { name: "Head-to-head results" });
  const headers = chart.getByRole("columnheader");
  await expect(headers).toHaveCount(18);
  await expect(headers.nth(1)).toContainText("Brenden B");
  await expect(chart.getByText("No matches").first()).toBeVisible();
  const brendenMatches = chart.getByRole("button", { name: /vs Brenden B/ });
  await expect(brendenMatches).toHaveText(["2–1", "2–0", "1–2", "2–0"]);
  await expect(chart.getByText("3 match wins, 1 match loss")).toHaveCount(1);
  await expect(chart.getByText("1 draw", { exact: true })).toBeVisible();

  await expect(chart.getByText("You", { exact: true })).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "Show self" })).toHaveCount(
    0
  );

  await expect(chart.locator("xpath=following-sibling::*[1]")).toHaveText(
    "Game scores put your wins first. Overall shows match records. Byes are excluded."
  );

  const brendenLink = chart.getByRole("link", { name: "Brenden B" });
  await expect(brendenLink).toHaveAttribute(
    "href",
    /\/players\/brenden-b\?view=lifetime#matchups$/
  );
  await brendenLink.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Brenden B");
  await expect(page).toHaveURL(/\/players\/brenden-b\?view=lifetime#matchups$/);
  await expect(page.locator("#matchups > .section-heading")).toBeInViewport();
});

test("the matchup chart contains horizontal scrolling and opens match details in both themes", async ({
  page,
  isMobile,
}) => {
  await page.setViewportSize({ width: isMobile ? 320 : 1280, height: 820 });
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto("players/chase-h#matchups");
    await expect(page.locator("html")).toHaveAttribute(
      "data-theme",
      colorScheme
    );
    const chart = page.getByRole("region", { name: "Head-to-head results" });
    const overall = chart.getByRole("rowheader", { name: "Overall" });
    await chart.focus();
    const firstPosition = (await overall.boundingBox())?.x;
    await chart.press("ArrowRight");
    await expect
      .poll(() => chart.evaluate((element) => element.scrollLeft))
      .toBeGreaterThan(0);
    await chart.evaluate((element) => {
      element.scrollLeft = element.scrollWidth;
    });
    await expect(chart.getByRole("columnheader").last()).toBeInViewport();
    expect(
      await chart.evaluate((element) => element.scrollLeft)
    ).toBeGreaterThan(0);
    expect((await overall.boundingBox())?.x).toBe(firstPosition);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth)
    ).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));

    const score = chart.getByRole("button", {
      name: /0–1 vs Brenden B.*Round 3/,
    });
    await score.scrollIntoViewIfNeeded();
    if (isMobile) {
      await score.tap();
    } else {
      await score.focus();
      await score.press("Enter");
    }
    const detail = page.getByRole("dialog");
    await expect(detail).toBeVisible();
    await expect(detail.getByRole("heading")).toHaveText("0–1 vs Brenden B");
    await expect(
      detail.getByText("September 26, 2026 · Round 3 · 1 drawn game")
    ).toBeVisible();
    const event = detail.getByRole("link", {
      name: /Pauper League - September/,
    });
    await expect(event).toHaveAttribute("href", /\/events\/7#round-23$/);
    await detail.getByRole("button", { name: "Close" }).click();
    await expect(detail).toBeHidden();
    if (!isMobile) await expect(score).toBeFocused();

    await chart.getByRole("button", { name: /1–1 vs Josh E.*Round 1/ }).click();
    await expect(detail.getByText(/Round 1 · 1 drawn game/)).toBeVisible();
    await detail.getByRole("link", { name: /Pauper League - August/ }).click();
    await expect(page).toHaveURL(/\/events\/6#round-15$/);
    await expect(page.locator("#round-15")).toBeInViewport();
  }
});

test("Tab and Shift+Tab keep the focused matchup control clear of the pinned labels", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto("players/chase-h#matchups");
  const chart = page.getByRole("region", { name: "Head-to-head results" });
  await chart.focus();
  const focusedControlIsVisible = () =>
    chart.evaluate((element) => {
      const focused = document.activeElement;
      const label = element.querySelector(".matchups-label");
      if (
        !focused ||
        focused === element ||
        !element.contains(focused) ||
        !label
      )
        return false;

      const control = focused.getBoundingClientRect();
      return (
        control.left >= label.getBoundingClientRect().right &&
        control.right <= element.getBoundingClientRect().right
      );
    });

  for (let index = 0; index < 20; index++) {
    await page.keyboard.press("Tab");
    await expect.poll(focusedControlIsVisible).toBe(true);
  }
  for (let index = 0; index < 10; index++) {
    await page.keyboard.press("Shift+Tab");
    await expect.poll(focusedControlIsVisible).toBe(true);
  }
});

test("pressing a partly visible player link keeps it under the pointer", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "Mouse activation is covered by the desktop project.");
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto("players/josh-e#matchups");
  const chart = page.getByRole("region", { name: "Head-to-head results" });
  const link = chart.getByRole("link", { name: "Chase H" });
  const linkBounds = (await link.boundingBox())!;
  const chartBounds = (await chart.boundingBox())!;
  const rightEdge = chartBounds.x + chartBounds.width;

  await chart.evaluate(
    (element, offset) => {
      element.scrollLeft += offset;
    },
    linkBounds.x - rightEdge + 24
  );
  await page.mouse.move(rightEdge - 12, linkBounds.y + linkBounds.height / 2);
  await page.mouse.down();
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      )
  );
  await page.mouse.up();
  await expect(page).toHaveURL(/\/players\/chase-h\?view=season-1#matchups$/);
});
