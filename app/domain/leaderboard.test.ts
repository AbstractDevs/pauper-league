import { describe, expect, it } from "vitest";
import { Schema } from "effect";
import {
  buildLeaderboard,
  buildLifetimeLeaderboard,
  formatPercentage,
  winPercentage,
} from "./leaderboard";
import { Season, type ResultRecord } from "./season";
import fixture from "../data/season-1.json";

const record = (wins: number, losses = 0, draws = 0): ResultRecord => ({
  wins,
  losses,
  draws,
});
function event(
  id: string,
  matchRecord: ResultRecord,
  gameRecord = record(6, 2),
  playerId = "a"
) {
  return {
    id,
    name: `Event ${id}`,
    date: "2026-01-01",
    rounds: 3,
    playedMatches: 3,
    byes: 0,
    entries: [
      {
        playerId,
        playerName: `${playerId.toUpperCase()} P`,
        archetype: "Deck",
        hasDecklist: false,
        matchRecord,
        gameRecord,
      },
    ],
  };
}
const season = (events: Season["events"]): Season => ({
  id: "test",
  name: "Test",
  events,
});

describe("provisional best-five standings", () => {
  it("caps only points and ranking records, preserving all-season records and trophies", () => {
    const result = buildLeaderboard(
      season(Array.from({ length: 7 }, (_, i) => event(String(i), record(3))))
    )[0]!;
    expect(result.selected.points).toBe(45);
    expect(result.selected.matchRecord).toEqual(record(15));
    expect(result.fullSeason).toMatchObject({
      points: 63,
      trophies: 7,
      matchRecord: record(21),
    });
    expect(
      result.events.filter((event) => event.counted).map((event) => event.id)
    ).toEqual(["6", "5", "4", "3", "2"]);
  });
  it("selects cutoff ties by match percentage, then game percentage, before recency", () => {
    const events = [0, 1, 2, 3].map((i) => event(String(i), record(3)));
    events.push(event("4", record(0, 1, 3), record(3, 2)));
    events.push({
      ...event("5", record(1, 3), record(6)),
      date: "2026-02-01",
    });
    events.push(event("6", record(0, 1, 3), record(4, 2)));
    const result = buildLeaderboard(season(events))[0]!;
    expect(
      result.events.filter((event) => event.counted).map((event) => event.id)
    ).toContain("6");
    expect(
      result.events
        .filter((event) => !event.counted)
        .map((event) => event.id)
        .sort()
    ).toEqual(["4", "5"]);
  });
  it("uses recency then numeric stable IDs only when selecting otherwise equal events", () => {
    const events = ["1", "2", "3", "4", "9", "10"].map((id) =>
      event(id, record(2, 1))
    );
    events[0] = { ...events[0]!, date: "2026-02-01" };
    const counted = buildLeaderboard(season(events))[0]!
      .events.filter((event) => event.counted)
      .map((event) => event.id);
    expect(counted).toContain("1");
    expect(counted).toContain("10");
    expect(counted).not.toContain("2");
  });
  it("includes zero-point participants and every event when fewer than five were attended", () => {
    expect(buildLeaderboard(season([]))).toEqual([]);
    for (const count of [1, 4, 5]) {
      const result = buildLeaderboard(
        season(
          Array.from({ length: count }, (_, i) =>
            event(String(i), record(0, 3))
          )
        )
      )[0]!;
      expect(result.selected.points).toBe(0);
      expect(result.events.filter((event) => event.counted)).toHaveLength(
        count
      );
      expect(result.rank).toBe(1);
    }
  });
  it("ranks using selected percentages and keeps exact ties despite differing full seasons", () => {
    const events = ["a", "b"].flatMap((id) =>
      Array.from({ length: 5 }, (_, i) =>
        event(`${id}${i}`, record(3), record(6), id)
      )
    );
    events.push(event("extra", record(0, 3), record(0, 6), "a"));
    events.push(event("third", record(2, 1), record(4, 2), "c"));
    const ranked = buildLeaderboard(season(events));
    expect(ranked.map((p) => [p.id, p.rank])).toEqual([
      ["a", 1],
      ["b", 1],
      ["c", 3],
    ]);
    expect(ranked[0]!.fullSeason.matchRecord).toEqual(record(15, 3));
  });
  it("uses both unrounded tiebreakers and combined records rather than average percentages", () => {
    const ranked = buildLeaderboard(
      season([
        event("a", record(1, 1, 1), record(3, 1), "a"),
        event("b", record(1, 2, 1), record(9), "b"),
        event("c", record(1, 1, 1), record(3, 2), "c"),
      ])
    );
    expect(ranked.map((p) => p.id)).toEqual(["a", "c", "b"]);
    const aggregated = buildLeaderboard(
      season([event("one", record(1)), event("two", record(1, 2))])
    )[0]!;
    expect(winPercentage(aggregated.selected.matchRecord, "match")).toBe(0.5);
  });
  it("uses half-win match draws to break a points tie", () => {
    const ranked = buildLeaderboard(
      season([
        event("a", record(1, 3), record(6), "a"),
        event("b", record(0, 1, 3), record(0, 6), "b"),
      ])
    );
    expect(ranked.map((p) => [p.id, p.rank])).toEqual([
      ["b", 1],
      ["a", 2],
    ]);
  });
  it("counts match draws as half wins and preserves game and zero-result percentages", () => {
    expect(winPercentage(record(2, 0, 1), "match")).toBe(2.5 / 3);
    expect(winPercentage(record(2, 1), "match")).toBe(2 / 3);
    expect(formatPercentage(record(0, 0, 3), "match")).toBe("50.0%");
    expect(formatPercentage(record(0), "match")).toBe("—");
    expect(formatPercentage(record(0, 3), "match")).toBe("0.0%");
    expect(winPercentage(record(2, 0, 1), "game")).toBe(1);
    expect(formatPercentage(record(0, 0, 3), "game")).toBe("—");
    const result = buildLeaderboard(
      season([event("one", record(0, 0, 3), record(0, 0, 3))])
    )[0]!;
    expect(result.selected.points).toBe(3);
    expect(result.fullSeason.trophies).toBe(0);
    const tied = buildLeaderboard(
      season([
        event("a", record(0), record(0), "a"),
        event("b", record(0, 3), record(0, 6), "b"),
      ])
    );
    expect(tied.map((player) => player.rank)).toEqual([1, 1]);
  });
  it("does not mutate input and reconciles Season 1 attendance and awards", () => {
    const input = Schema.decodeUnknownSync(Season)(fixture);
    const before = JSON.stringify(input);
    const result = buildLeaderboard(input);
    expect(JSON.stringify(input)).toBe(before);
    expect(result).toHaveLength(17);
    expect(result.reduce((sum, p) => sum + p.events.length, 0)).toBe(54);
    const alex = result.find((p) => p.name === "Alex M")!;
    expect(alex.events.find((e) => e.date === "2026-06-06")).toMatchObject({
      matchRecord: record(1, 1, 1),
      gameRecord: record(4, 3, 1),
    });
    expect(
      result.filter((p) => p.selected.points === 0).map((p) => p.name)
    ).toEqual(["Dan C", "Lily M"]);
  });
});

it("lifetime counts every event across seasons once, without the best-five cap", () => {
  const first = season(
    Array.from({ length: 6 }, (_, i) => event(String(i), record(3)))
  );
  const next = {
    ...season([first.events[0]!, event("next", record(1, 1, 1))]),
    id: "next",
  };
  const lifetime = buildLifetimeLeaderboard([first, next])[0]!;
  expect(lifetime.selected.points).toBe(58);
  expect(lifetime.selected.matchRecord).toEqual(record(19, 1, 1));
  expect(lifetime.events).toHaveLength(7);
  expect(lifetime.events.every((event) => event.counted)).toBe(true);
  expect(buildLeaderboard(first)[0]!.selected.points).toBe(45);
  expect(buildLifetimeLeaderboard([])).toEqual([]);
});
