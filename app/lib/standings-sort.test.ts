import { expect, it } from "vitest";
import { Schema } from "effect";
import { Season } from "../domain/season";
import { buildLeaderboard } from "../domain/leaderboard";
import fixture from "../data/season-1.json";
import {
  sortStandings,
  defaultSortDirection,
  standingsColumns,
} from "./standings-sort";

const players = buildLeaderboard(Schema.decodeUnknownSync(Season)(fixture));
it("defaults to rank/name ascending and numeric columns descending", () => {
  for (const { key } of standingsColumns) {
    expect(defaultSortDirection(key)).toBe(
      key === "rank" || key === "name" ? "ascending" : "descending"
    );
  }
});
it("sorts independently of season ranks without mutating its input", () => {
  const before = JSON.stringify(players);
  const sorted = sortStandings(players, "name", "ascending");
  expect(sorted[0]!.name).toBe("Alex L");
  expect(sorted[0]!.rank).toBe(players.find((p) => p.name === "Alex L")!.rank);
  expect(JSON.stringify(players)).toBe(before);
  expect(sortStandings(sorted, "rank", "ascending")).toEqual(players);
  expect(sortStandings(players, "events", "descending")[0]!.name).toBe(
    "Josh E"
  );
});
it("sorts counted points, numeric records, and full-season percentages with undefined values last", () => {
  const base = players[0]!;
  const a = {
    ...base,
    id: "a",
    name: "A",
    rank: 1,
    selected: { ...base.selected, points: 6 },
    fullSeason: {
      ...base.fullSeason,
      points: 99,
      matchRecord: { wins: 2, losses: 1, draws: 0 },
    },
  };
  const b = {
    ...base,
    id: "b",
    name: "B",
    rank: 2,
    selected: { ...base.selected, points: 9 },
    fullSeason: {
      ...base.fullSeason,
      points: 9,
      matchRecord: { wins: 10, losses: 20, draws: 0 },
    },
  };
  const c = {
    ...base,
    id: "c",
    name: "C",
    rank: 3,
    fullSeason: {
      ...base.fullSeason,
      matchRecord: { wins: 0, losses: 0, draws: 3 },
    },
  };
  const empty = {
    ...c,
    id: "empty",
    fullSeason: {
      ...c.fullSeason,
      matchRecord: { wins: 0, losses: 0, draws: 0 },
    },
  };
  expect(
    sortStandings([a, b], "points", "descending").map((p) => p.id)
  ).toEqual(["b", "a"]);
  expect(
    sortStandings([a, b], "matchRecord", "descending").map((p) => p.id)
  ).toEqual(["b", "a"]);
  expect(
    sortStandings([a, b, c, empty], "matchWinRate", "descending").map(
      (p) => p.id
    )
  ).toEqual(["a", "c", "b", "empty"]);
  expect(
    sortStandings([a, b, c, empty], "matchWinRate", "ascending").map(
      (p) => p.id
    )
  ).toEqual(["b", "c", "a", "empty"]);
  const tiedWins = {
    ...b,
    fullSeason: {
      ...b.fullSeason,
      matchRecord: { wins: 2, losses: 2, draws: 1 },
    },
  };
  expect(
    sortStandings([a, tiedWins], "matchRecord", "descending").map((p) => p.id)
  ).toEqual(["a", "b"]);
});
