import { DecklistLink } from "~/components/decklist-link";
import { ArchetypeArt } from "~/components/archetype-art";
import { archetypeForLabel } from "~/domain/archetype";
import { eventPath } from "~/domain/deck";
import { Matchups } from "~/components/matchups";
import { collectMatchups } from "~/domain/matchups";
import { capturedDeckId, history } from "~/services/history.server";
import { Link } from "react-router";
import { Badge } from "~/components/ui/badge";
import { formatPercentage, formatRecord } from "~/domain/leaderboard";
import { eventDate } from "~/lib/date";
import { loadLeaderboardViews } from "~/services/leaderboard.server";
import { playerProfilePath, useLeaderboardView } from "~/lib/leaderboard-view";
import type { Route } from "./+types/player";

export async function loader({ params }: Route.LoaderArgs) {
  const { views } = await loadLeaderboardViews();
  const profiles = views.flatMap(({ players, ...view }) => {
    const player = players.find((player) => player.slug === params.playerSlug);
    if (!player) return [];
    const matches = collectMatchups(
      history,
      player.id,
      new Set(player.events.map((event) => event.id))
    );
    return [
      {
        ...view,
        matchupColumns: players.map(({ id, name, rank, slug }) => ({
          id,
          name,
          rank,
          href: `${playerProfilePath(slug, view.query)}#matchups`,
          meetings: matches.get(id) ?? [],
        })),
        player: {
          ...player,
          events: player.events.map((event) => ({
            ...event,
            deckId: capturedDeckId(event.id, player.id),
          })),
        },
      },
    ];
  });
  if (!profiles.length) throw new Response("Player not found", { status: 404 });
  return { profiles };
}
export const meta: Route.MetaFunction = ({ loaderData }) => [
  {
    title: `${loaderData?.profiles[0]?.player.name ?? "Player not found"} — Abstract Pauper`,
  },
];

export default function Player({
  loaderData: { profiles },
}: Route.ComponentProps) {
  const view = useLeaderboardView(profiles);
  const { player } = view;
  const counted = player.events.filter((event) => event.counted).length;
  return (
    <>
      <section className="page-intro">
        <Link to={`/leaderboards?view=${view.query}`}>
          Back to leaderboards
        </Link>
        <p className="eyebrow">{view.name} · Player</p>
        <h1>{player.name}</h1>
        <p>
          Rank {player.rank} · {player.selected.points} points from {counted}{" "}
          counted {counted === 1 ? "event" : "events"}.
        </p>
        <p className="player-scoring-note">
          Provisional standings ·{" "}
          <Link to={`/leaderboards?view=${view.query}#scoring`}>
            How scoring works
          </Link>
        </p>
      </section>
      <section className="section-block" aria-labelledby="full-season-heading">
        <div className="section-heading">
          <h2 id="full-season-heading">
            {view.lifetime ? "Lifetime statistics" : "Full season"}
          </h2>
          <p>
            All {player.events.length} events
            {view.lifetime
              ? " across the league."
              : ", including those outside your best five."}
          </p>
        </div>
        <dl className="player-stats">
          {[
            ["Events attended", player.events.length],
            ["Trophies", player.fullSeason.trophies],
            ["Match record", formatRecord(player.fullSeason.matchRecord)],
            [
              "Match win percentage",
              formatPercentage(player.fullSeason.matchRecord, "match"),
            ],
            ["Game record", formatRecord(player.fullSeason.gameRecord)],
            [
              "Game win percentage",
              formatPercentage(player.fullSeason.gameRecord, "game"),
            ],
          ].map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="data-note">
          Records are wins–losses–draws. A drawn match counts as half a win in
          match win percentage. Game win percentage divides wins by wins plus
          losses. Missing percentages show as “—”. Awarded byes are included.
          Trophies mark 3–0 events.
        </p>
      </section>
      <Matchups
        key={`${player.id}:${view.id}`}
        id="matchups"
        playerId={player.id}
        columns={view.matchupColumns}
      />
      <section
        className="section-block player-events"
        aria-labelledby="player-events-heading"
      >
        <div className="section-heading">
          <h2 id="player-events-heading">Event results</h2>
          <p>
            {counted} of {player.events.length} events count toward leaderboard
            points and rank.
          </p>
        </div>
        {player.events.map((event) => (
          <article className="player-event" key={event.id}>
            <div className="player-event-heading">
              <div>
                <p className="event-date">{eventDate(event.date)}</p>
                <h3>
                  <Link to={eventPath(event.id)}>{event.name}</Link>
                </h3>
                <div className="event-archetype">
                  <Link
                    to={`/archetypes/${archetypeForLabel(event.archetype).id}`}
                  >
                    {archetypeForLabel(event.archetype).name}
                  </Link>
                  <ArchetypeArt
                    archetype={archetypeForLabel(event.archetype)}
                    shape="square"
                  />
                </div>
              </div>
              <Badge variant={event.counted ? "default" : "outline"}>
                {event.counted ? "Counts toward leaderboard" : "Not counted"}
              </Badge>
            </div>
            {event.deckId && (
              <DecklistLink id={event.deckId} context={event.name} />
            )}
            <dl className="event-results">
              <div>
                <dt>Match record</dt>
                <dd>{formatRecord(event.matchRecord)}</dd>
              </div>
              <div>
                <dt>Game record</dt>
                <dd>{formatRecord(event.gameRecord)}</dd>
              </div>
              <div>
                <dt>Event points</dt>
                <dd>{event.points}</dd>
              </div>
              <div>
                <dt>Trophy</dt>
                <dd>{event.trophy ? "3–0 finish" : "—"}</dd>
              </div>
            </dl>
          </article>
        ))}
      </section>
    </>
  );
}
