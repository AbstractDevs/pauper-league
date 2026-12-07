import { useState } from "react";
import { Link } from "react-router";
import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";
import {
  defaultSortDirection,
  sortStandings,
  standingsColumns,
  type StandingsSortKey,
  type SortDirection,
} from "~/lib/standings-sort";
import { Badge } from "~/components/ui/badge";
import { ScoringRules } from "~/components/scoring-rules";
import { formatPercentage, formatRecord } from "~/domain/leaderboard";
import { loadLeaderboardViews } from "~/services/leaderboard.server";
import type { Route } from "./+types/leaderboards";

export const meta: Route.MetaFunction = () => [
  { title: "Leaderboards — Abstract Pauper" },
];
export const loader = () => loadLeaderboardViews();
import { useLeaderboardView } from "~/lib/leaderboard-view";

function TrophyIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M7 2h10v3h4v4a5 5 0 0 1-5 5h-.1a5 5 0 0 1-2.9 1.9V19h4v3H7v-3h4v-3.1A5 5 0 0 1 8.1 14H8a5 5 0 0 1-5-5V5h4V2Zm0 5H5v2a3 3 0 0 0 2.1 2.9A5 5 0 0 1 7 11V7Zm10 0v4c0 .3 0 .6-.1.9A3 3 0 0 0 19 9V7h-2Z" />
    </svg>
  );
}

export default function Leaderboards({
  loaderData: { views },
}: Route.ComponentProps) {
  const view = useLeaderboardView(views);
  return <Standings key={view.id} view={view} views={views} />;
}

function Standings({
  view,
  views,
}: {
  view: Route.ComponentProps["loaderData"]["views"][number];
  views: Route.ComponentProps["loaderData"]["views"];
}) {
  const { players } = view;
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<{
    key: StandingsSortKey;
    direction: SortDirection;
  }>({ key: "rank", direction: "ascending" });
  const shown = sortStandings(
    players.filter((player) =>
      player.name
        .toLocaleLowerCase()
        .includes(search.trim().toLocaleLowerCase())
    ),
    sort.key,
    sort.direction
  );
  function changeSort(key: StandingsSortKey) {
    setSort((previous) => ({
      key,
      direction:
        previous.key === key
          ? previous.direction === "ascending"
            ? "descending"
            : "ascending"
          : defaultSortDirection(key),
    }));
  }
  return (
    <>
      <section className="section-block" aria-labelledby="standings-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">
              {view.name} · {view.status}
            </p>
            <h1 id="standings-heading" className="standings-title">
              Leaderboards
            </h1>
          </div>
          {!view.upcoming && (
            <label className="player-search">
              Find a player
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Player name…"
              />
            </label>
          )}
        </div>
        <nav className="leaderboard-views" aria-label="Leaderboard views">
          {views.map((option) => (
            <Link
              key={option.id}
              to={`?view=${option.query}`}
              preventScrollReset
              aria-current={view.id === option.id ? "page" : undefined}
            >
              {option.label}
            </Link>
          ))}
        </nav>
        {view.upcoming ? (
          <div className="season-empty" aria-live="polite">
            <h2>{view.name} has not yet begun.</h2>
            <p>
              Standings will appear here once the season’s first event is
              complete.
            </p>
          </div>
        ) : (
          <>
            <p className="standings-note">
              <Badge variant="outline">Provisional scoring</Badge>{" "}
              {view.lifetime
                ? "Every completed event counts toward lifetime points, rank, and statistics."
                : "Points and rank: best five events. All other statistics: full season."}{" "}
              <a href="#scoring">Scoring rules</a>
            </p>
            <p className="standings-detail-hint">
              Select a player for all {view.lifetime ? "lifetime" : "season"}{" "}
              statistics.
            </p>
            <section
              className="standings-container"
              aria-label="Season standings table"
            >
              <table className="standings-table">
                <caption className="sr-only">
                  {view.name} standings. Match records are wins, losses, draws.
                </caption>
                <thead>
                  <tr>
                    {standingsColumns.map(({ key, label }) => {
                      const active = sort.key === key;
                      const Icon = active
                        ? sort.direction === "ascending"
                          ? ArrowUp
                          : ArrowDown
                        : ArrowUpDown;
                      return (
                        <th
                          key={key}
                          scope="col"
                          aria-sort={active ? sort.direction : undefined}
                        >
                          <button type="button" onClick={() => changeSort(key)}>
                            <span>{label}</span>
                            <Icon aria-hidden="true" />
                          </button>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {shown.map((player) => (
                    <tr key={player.id}>
                      <td>{player.rank}</td>
                      <th scope="row">
                        <Link
                          to={`/players/${encodeURIComponent(player.slug)}?view=${view.query}`}
                        >
                          {player.name}
                        </Link>
                        {player.fullSeason.trophies > 0 && (
                          <span className="trophy-icons">
                            <span className="sr-only">{`${player.fullSeason.trophies} ${player.fullSeason.trophies === 1 ? "trophy" : "trophies"}: ${view.lifetime ? "lifetime" : "full-season"} 3–0 finishes`}</span>
                            <TrophyIcon />
                            {player.fullSeason.trophies > 1 && (
                              <span aria-hidden="true">
                                ×{player.fullSeason.trophies}
                              </span>
                            )}
                          </span>
                        )}
                      </th>
                      <td className="standings-points">
                        {player.selected.points}
                      </td>
                      <td>{player.events.length}</td>
                      <td>{formatRecord(player.fullSeason.matchRecord)}</td>
                      <td>{formatPercentage(player.fullSeason.matchRecord)}</td>
                      <td>{formatRecord(player.fullSeason.gameRecord)}</td>
                      <td>{formatPercentage(player.fullSeason.gameRecord)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
            {shown.length === 0 && (
              <p className="empty-state">
                {players.length
                  ? "No players match your search."
                  : "No season participants yet."}
              </p>
            )}
            <output className="data-note block" aria-live="polite">
              {shown.length} of {players.length} players · Sorted by{" "}
              {standingsColumns
                .find((column) => column.key === sort.key)
                ?.label.toLowerCase()}
              , {sort.direction}.
            </output>
            <p className="trophy-legend">
              <TrophyIcon /> Each trophy marks a{" "}
              {view.lifetime ? "lifetime" : "full-season"} 3–0 event.
            </p>
            <ScoringRules lifetime={view.lifetime} />
          </>
        )}
      </section>
    </>
  );
}
