import { DecklistLink, DecklistMissing } from "~/components/decklist-link";
import { Link } from "react-router";
import { archetypeForLabel } from "~/domain/archetype";
import { formatRecord } from "~/domain/leaderboard";
import { playerSlug } from "~/domain/player-slug";
import { eventDate } from "~/lib/date";
import { capturedDeckId, history } from "~/services/history.server";
import { loadOverview } from "~/services/overview.server";
import type { Route } from "./+types/event";

export async function loader({ params }: Route.LoaderArgs) {
  const { season } = await loadOverview();
  const event = season.events.find(({ id }) => id === params.eventId);
  if (!event) throw new Response("Event not found", { status: 404 });
  const playerNames = new Map(
    history.players.map(({ id, name }) => [id, name])
  );
  return {
    ...event,
    seasonName: season.name,
    entries: event.entries.map((entry) => ({
      playerId: entry.playerId,
      playerName: entry.playerName,
      slug: playerSlug(playerNames.get(entry.playerId) ?? entry.playerName),
      archetype: archetypeForLabel(entry.archetype),
      matchRecord: entry.matchRecord,
      deckId: capturedDeckId(event.id, entry.playerId),
    })),
  };
}

export const meta: Route.MetaFunction = ({ loaderData }) => [
  { title: `${loaderData?.name ?? "Event not found"} — Abstract Pauper` },
];

export default function Event({ loaderData: event }: Route.ComponentProps) {
  return (
    <>
      <section className="page-intro event-intro">
        <Link to="/season-1#events">Back to season events</Link>
        <p className="eyebrow">
          {event.seasonName} · {eventDate(event.date)}
        </p>
        <h1>{event.name}</h1>
      </section>
      <section
        className="section-block"
        aria-labelledby="event-results-heading"
      >
        <div className="section-heading">
          <h2 id="event-results-heading">Event results</h2>
        </div>
        {event.entries.map((entry) => (
          <article className="player-event" key={entry.playerId}>
            <h3>
              <Link to={`/players/${entry.slug}?view=season-1`}>
                {entry.playerName}
              </Link>
            </h3>
            <div className="deck-context">
              <Link to={`/archetypes/${entry.archetype.id}`}>
                {entry.archetype.name}
              </Link>
              <span>Match record {formatRecord(entry.matchRecord)}</span>
            </div>
            {entry.deckId ? (
              <DecklistLink id={entry.deckId} context={entry.playerName} />
            ) : (
              <DecklistMissing />
            )}
          </article>
        ))}
      </section>
    </>
  );
}
