import { Link } from "react-router";
import { ArchetypeArt } from "~/components/archetype-art";
import { TrophyIcon } from "~/components/trophy-icon";
import { archetypeForLabel } from "~/domain/archetype";
import { deckPath } from "~/domain/deck";
import {
  earnedTrophy,
  eventPoints,
  formatPercentage,
  formatRecord,
} from "~/domain/leaderboard";
import { playerSlug } from "~/domain/player-slug";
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
      matchRecord: result.matchRecord,
      gameRecord: result.gameRecord,
      deckId: deck.status === "captured" ? deck.snapshot.id : null,
    };
  });
  return {
    name: event.name,
    entries: entries.sort((a, b) => a.placement - b.placement),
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
              <th scope="col" className="event-place" aria-sort="ascending">
                Place
              </th>
              <th scope="col" className="event-player">
                Player
              </th>
              <th scope="col" className="event-deck">
                Deck
              </th>
              <th scope="col" className="event-points">
                Event points
              </th>
              <th scope="col" className="event-match-record">
                Match record
              </th>
              <th scope="col" className="event-win-rate">
                Match win %
              </th>
              <th scope="col" className="event-game-record">
                Game record
              </th>
              <th scope="col" className="event-win-rate">
                Game win %
              </th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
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
      <FinalStandings eventName={event.name} entries={event.entries} />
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
