import {
  buildLeaderboard,
  buildLifetimeLeaderboard,
} from "~/domain/leaderboard";
import { loadOverview } from "./overview.server";

/** The upcoming season is a placeholder, not imported event history. */
export async function loadLeaderboardViews() {
  const { season } = await loadOverview();
  const upcoming = { id: "season-1", name: "Season 1", events: [] };
  return {
    views: [
      {
        id: "lifetime",
        query: "lifetime",
        label: "Lifetime",
        name: "Lifetime",
        status: "All completed events",
        lifetime: true,
        upcoming: false,
        players: buildLifetimeLeaderboard([season, upcoming]),
      },
      {
        id: upcoming.id,
        query: "current",
        label: "Current Season",
        name: upcoming.name,
        status: "Not yet begun",
        lifetime: false,
        upcoming: true,
        players: buildLeaderboard(upcoming),
      },
      {
        id: season.id,
        query: season.id,
        label: season.name,
        name: season.name,
        status: "Complete",
        lifetime: false,
        upcoming: false,
        players: buildLeaderboard(season),
      },
    ],
  };
}
