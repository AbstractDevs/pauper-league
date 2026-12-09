import type { buildLeaderboard } from "../domain/leaderboard";
import { winPercentage } from "../domain/leaderboard";
import type { ResultRecord } from "../domain/season";

export const standingsColumns = [
  { key: "rank", label: "Rank" },
  { key: "name", label: "Player" },
  { key: "points", label: "Points" },
  { key: "events", label: "Events" },
  { key: "matchRecord", label: "Match record" },
  { key: "matchWinRate", label: "Match win %" },
  { key: "gameRecord", label: "Game record" },
  { key: "gameWinRate", label: "Game win %" },
] as const;
export type StandingsSortKey = (typeof standingsColumns)[number]["key"];
export type SortDirection = "ascending" | "descending";
type Player = ReturnType<typeof buildLeaderboard>[number];

export function defaultSortDirection(key: StandingsSortKey): SortDirection {
  return key === "rank" || key === "name" ? "ascending" : "descending";
}

export function compareRecord(a: ResultRecord, b: ResultRecord) {
  // Descending: most wins, then fewest losses, then most draws.
  return a.wins - b.wins || b.losses - a.losses || a.draws - b.draws;
}

export function compareWinPercentage(
  a: ResultRecord,
  b: ResultRecord,
  kind: Parameters<typeof winPercentage>[1],
  direction: SortDirection
) {
  return compareWinRates(
    winPercentage(a, kind),
    winPercentage(b, kind),
    direction
  );
}

export function compareWinRates(
  first: number | null,
  second: number | null,
  direction: SortDirection
) {
  // Undefined percentages stay last in either direction.
  if (first === null) return second === null ? 0 : 1;
  if (second === null) return -1;
  return direction === "ascending" ? first - second : second - first;
}

/** Presentation order only: season ranks and source data remain unchanged. */
export function sortStandings(
  players: readonly Player[],
  key: StandingsSortKey,
  direction: SortDirection
) {
  const sign = direction === "ascending" ? 1 : -1;
  return [...players].sort((a, b) => {
    let comparison = 0;
    if (key === "matchWinRate" || key === "gameWinRate") {
      const kind = key === "matchWinRate" ? "match" : "game";
      const record = kind === "match" ? "matchRecord" : "gameRecord";
      comparison = compareWinPercentage(
        a.fullSeason[record],
        b.fullSeason[record],
        kind,
        direction
      );
    } else if (key === "name") comparison = sign * a.name.localeCompare(b.name);
    else if (key === "rank") comparison = sign * (a.rank - b.rank);
    else if (key === "points")
      comparison = sign * (a.selected.points - b.selected.points);
    else if (key === "events")
      comparison = sign * (a.events.length - b.events.length);
    else
      comparison = sign * compareRecord(a.fullSeason[key], b.fullSeason[key]);
    return (
      comparison ||
      a.rank - b.rank ||
      a.name.localeCompare(b.name) ||
      a.id.localeCompare(b.id)
    );
  });
}
