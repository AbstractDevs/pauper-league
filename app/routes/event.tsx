import { Link } from "react-router";
import { ArchetypeArt } from "~/components/archetype-art";
import { SortableColumnHeader } from "~/components/sortable-column-header";
import { TrophyIcon } from "~/components/trophy-icon";
import { archetypeForLabel } from "~/domain/archetype";
import { deckPath } from "~/domain/deck";
import {
  earnedTrophy,
  eventPoints,
  formatPercentage,
  formatRecord,
  formatWinRate,
} from "~/domain/leaderboard";
import { playerSlug } from "~/domain/player-slug";
import {
  compareRecord,
  compareWinPercentage,
  compareWinRates,
  type SortDirection,
} from "~/lib/standings-sort";
import { useStandingsSort } from "~/lib/use-standings-sort";
import { history } from "~/services/history.server";
import { loadOverview } from "~/services/overview.server";
import type { Route } from "./+types/event";

export async function loader({ params }: Route.LoaderArgs) {
  const { season } = await loadOverview();
  const event = history.events.find(({ id }) => id === params.eventId);
  const summary = season.events.find(({ id }) => id === params.eventId);
  if (!event || !summary)
    throw new Response("Event not found", { status: 404 });
  const playerNames = new Map(
    history.players.map(({ id, name }) => [id, name])
  );
  const results = new Map(
    summary.entries.map((entry) => [entry.playerId, entry])
  );
  const entries = event.registrations.map((registration) => {
    const { playerId, playerName, placement, archetype, deck } = registration;
    const result = results.get(playerId);
    if (!result)
      throw new Error(
        `Missing results for player ${playerId} in event ${event.id}`
      );
    return {
      playerId,
      playerName,
      placement,
      slug: playerSlug(playerNames.get(playerId) ?? playerName),
      archetype: archetypeForLabel(archetype),
      opponentMatchWinRate: registration.opponentMatchWinRate ?? null,
      matchRecord: result.matchRecord,
      gameRecord: result.gameRecord,
      deckId: deck.status === "captured" ? deck.snapshot.id : null,
    };
  });
  return {
    id: event.id,
    name: event.name,
    entries,
    rounds: [...event.rounds]
      .sort((a, b) => a.number - b.number)
      .map(({ id, number, matches }) => ({
        id,
        number,
        matches: matches.filter((match) => match.reported),
      })),
  };
}

export const meta: Route.MetaFunction = ({ loaderData }) => [
  { title: `${loaderData?.name ?? "Event not found"} — Abstract Pauper` },
];

type Entry = Route.ComponentProps["loaderData"]["entries"][number];
type Match =
  Route.ComponentProps["loaderData"]["rounds"][number]["matches"][number];

const eventColumns = [
  { key: "placement", label: "Place", className: "event-place" },
  { key: "playerName", label: "Player", className: "event-player" },
  { key: "deck", label: "Deck", className: "event-deck" },
  { key: "points", label: "Event points", className: "event-points" },
  {
    key: "matchRecord",
    label: "Match record",
    className: "event-match-record",
  },
  { key: "matchWinRate", label: "Match win %", className: "event-win-rate" },
  {
    key: "opponentMatchWinRate",
    label: "Opponent win %",
    className: "event-opponent-win-rate",
  },
  { key: "gameRecord", label: "Game record", className: "event-game-record" },
  { key: "gameWinRate", label: "Game win %", className: "event-win-rate" },
] as const;

type EventSortKey = (typeof eventColumns)[number]["key"];

function defaultEventSortDirection(key: EventSortKey): SortDirection {
  return key === "placement" || key === "playerName" || key === "deck"
    ? "ascending"
    : "descending";
}

function compareEntries(
  a: Entry,
  b: Entry,
  key: EventSortKey,
  direction: SortDirection
) {
  const sign = direction === "ascending" ? 1 : -1;
  switch (key) {
    case "placement":
      return sign * (a.placement - b.placement);
    case "playerName":
      return sign * a.playerName.localeCompare(b.playerName);
    case "deck":
      return sign * a.archetype.name.localeCompare(b.archetype.name);
    case "points":
      return sign * (eventPoints(a.matchRecord) - eventPoints(b.matchRecord));
    case "matchRecord":
    case "gameRecord":
      return sign * compareRecord(a[key], b[key]);
    case "matchWinRate":
      return compareWinPercentage(
        a.matchRecord,
        b.matchRecord,
        "match",
        direction
      );
    case "gameWinRate":
      return compareWinPercentage(
        a.gameRecord,
        b.gameRecord,
        "game",
        direction
      );
    case "opponentMatchWinRate":
      return compareWinRates(
        a.opponentMatchWinRate,
        b.opponentMatchWinRate,
        direction
      );
  }
}

function EventPlayerLink({ entry }: { entry: Entry }) {
  return (
    <Link
      className="event-player-link"
      to={`/players/${encodeURIComponent(entry.slug)}?view=season-1`}
    >
      {entry.playerName}
    </Link>
  );
}

function EventDeckLink({
  archetype,
  deckId,
}: {
  archetype: Entry["archetype"];
  deckId?: Entry["deckId"];
}) {
  return (
    <Link
      className="event-archetype-link"
      to={deckId ? deckPath(deckId) : `/archetypes/${archetype.id}`}
    >
      <span>
        {archetype.name}
        {deckId && <span className="sr-only"> (captured decklist)</span>}
      </span>
    </Link>
  );
}

function FinalStandings({
  eventName,
  entries,
}: {
  eventName: string;
  entries: Entry[];
}) {
  const { sort, changeSort } = useStandingsSort<EventSortKey>(
    "placement",
    defaultEventSortDirection
  );
  const sortedEntries = [...entries].sort(
    (a, b) =>
      compareEntries(a, b, sort.key, sort.direction) ||
      a.placement - b.placement
  );

  return (
    <section
      className="section-block event-standings"
      aria-labelledby="event-standings"
    >
      <div className="section-heading">
        <h1 id="event-standings" className="event-standings-title">
          {eventName}
        </h1>
      </div>
      <p className="event-standings-scroll-hint data-note">
        Scroll the table to see more statistics.
      </p>
      <section
        className="table-scroll"
        aria-label="Final standings table"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Keyboard users need to be able to scroll the table.
        tabIndex={0}
      >
        <table className="event-standings-table">
          <thead>
            <tr>
              <th scope="col" className="event-standings-art">
                <span className="sr-only">Deck artwork</span>
              </th>
              {eventColumns.map(({ key, label, className }) => (
                <SortableColumnHeader
                  key={key}
                  className={className}
                  label={label}
                  direction={sort.key === key ? sort.direction : undefined}
                  onSort={() => changeSort(key)}
                  scrollOnFocus
                />
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedEntries.map((entry) => (
              <tr key={entry.playerId}>
                <td className="event-standings-art">
                  <Link
                    className="event-standings-art-link"
                    to={`/archetypes/${entry.archetype.id}`}
                    aria-label={`${entry.archetype.name} archetype (artwork)`}
                  >
                    <ArchetypeArt archetype={entry.archetype} shape="icon" />
                  </Link>
                </td>
                <td className="event-place">{entry.placement}</td>
                <th scope="row" className="event-player">
                  <div className="event-standing-player">
                    <EventPlayerLink entry={entry} />
                    {earnedTrophy(entry.matchRecord) && (
                      <span className="trophy-icons">
                        <TrophyIcon />
                        <span className="sr-only">Trophy for a 3–0 finish</span>
                      </span>
                    )}
                  </div>
                </th>
                <td className="event-deck">
                  <EventDeckLink
                    archetype={entry.archetype}
                    deckId={entry.deckId}
                  />
                </td>
                <td className="event-points">
                  {eventPoints(entry.matchRecord)}
                </td>
                <td>{formatRecord(entry.matchRecord)}</td>
                <td className="event-win-rate">
                  {formatPercentage(entry.matchRecord, "match")}
                </td>
                <td className="event-opponent-win-rate">
                  {formatWinRate(entry.opponentMatchWinRate)}
                </td>
                <td className="event-game-record">
                  {formatRecord(entry.gameRecord)}
                </td>
                <td className="event-win-rate">
                  {formatPercentage(entry.gameRecord, "game")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </section>
  );
}

function MatchPlayer({ entry }: { entry: Entry }) {
  return (
    <div className="match-player">
      <ArchetypeArt archetype={entry.archetype} shape="icon" />
      <div className="match-identity">
        <EventPlayerLink entry={entry} />
        <span className="match-identity-divider" aria-hidden="true">
          |
        </span>
        <EventDeckLink archetype={entry.archetype} />
      </div>
    </div>
  );
}

function Matchup({
  match,
  entries,
}: {
  match: Match;
  entries: Map<string, Entry>;
}) {
  const first = entries.get(match.player1Id)!;
  const second =
    match.player2Id === null ? null : entries.get(match.player2Id)!;
  const { player1Wins, player2Wins, draws, bye } = match;
  return (
    <li className="event-match">
      <div className="match-result">
        <MatchPlayer entry={first} />
        {bye ? (
          <>
            <span className="match-score match-bye-score" aria-hidden="true">
              -
            </span>
            <span className="match-bye-opponent">Bye</span>
          </>
        ) : (
          <>
            <span className="match-score">
              {player1Wins}
              <span className="sr-only"> game wins</span>
            </span>
            <MatchPlayer entry={second!} />
            <span className="match-score">
              {player2Wins}
              <span className="sr-only"> game wins</span>
            </span>
          </>
        )}
      </div>
      {!bye && (player1Wins === player2Wins || draws > 0) && (
        <p className="match-note">
          {[
            player1Wins === player2Wins ? "Match draw" : "",
            draws > 0 ? `${draws} ${draws === 1 ? "game" : "games"} drawn` : "",
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      )}
    </li>
  );
}

export default function Event({ loaderData: event }: Route.ComponentProps) {
  const entries = new Map(
    event.entries.map((entry) => [entry.playerId, entry])
  );
  return (
    <>
      <FinalStandings
        key={event.id}
        eventName={event.name}
        entries={event.entries}
      />
      <section
        className="section-block event-round-results"
        aria-label="Round Results"
      >
        {event.rounds.map((round) => (
          <section
            className="event-round"
            key={round.id}
            aria-labelledby={`round-${round.id}`}
          >
            <h2 id={`round-${round.id}`}>Round {round.number}</h2>
            <ul
              className="event-matchups"
              // oxlint-disable-next-line jsx-a11y/no-redundant-roles -- Preserve list semantics in Safari with list-style: none.
              role="list"
            >
              {round.matches.map((match) => (
                <Matchup key={match.id} match={match} entries={entries} />
              ))}
            </ul>
          </section>
        ))}
      </section>
    </>
  );
}
