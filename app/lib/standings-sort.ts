import type { buildLeaderboard } from "../domain/leaderboard";
import { winPercentage } from "../domain/leaderboard";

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

/** Presentation order only: season ranks and source data remain unchanged. */
export function sortStandings(
  players: readonly Player[],
  key: StandingsSortKey,
  direction: SortDirection
) {
  const sign = direction === "ascending" ? 1 : -1;
  return [...players].sort((a, b) => {
    let comparison = 0;
    if (key === "name") comparison = a.name.localeCompare(b.name);
    else if (key === "rank") comparison = a.rank - b.rank;
    else if (key === "points")
      comparison = a.selected.points - b.selected.points;
    else if (key === "events") comparison = a.events.length - b.events.length;
    else if (key === "matchRecord" || key === "gameRecord") {
      const ar = a.fullSeason[key],
        br = b.fullSeason[key];
      // Descending: most wins, then fewest losses, then most draws.
      comparison =
        ar.wins - br.wins || br.losses - ar.losses || ar.draws - br.draws;
    } else {
      const kind = key === "matchWinRate" ? "match" : "game";
      const record = kind === "match" ? "matchRecord" : "gameRecord";
      const ar = winPercentage(a.fullSeason[record], kind),
        br = winPercentage(b.fullSeason[record], kind);
      // Undefined percentages stay last in either direction.
      if (ar === null && br !== null) return 1;
      if (br === null && ar !== null) return -1;
      comparison = (ar ?? 0) - (br ?? 0);
    }
    return (
      sign * comparison ||
      a.rank - b.rank ||
      a.name.localeCompare(b.name) ||
      a.id.localeCompare(b.id)
    );
  });
}
