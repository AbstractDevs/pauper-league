import { Link } from "react-router";
import { DeckViewer } from "~/components/deck-viewer";
import { eventPath } from "~/domain/deck";
import { eventDate } from "~/lib/date";
import { loadDeck } from "~/services/deck.server";
import type { Route } from "./+types/deck";

export function loader({ params }: Route.LoaderArgs) {
  const deck = loadDeck(params.deckId);
  if (!deck) throw new Response("Decklist not found", { status: 404 });
  return deck;
}

export const meta: Route.MetaFunction = ({ loaderData }) => [
  {
    title: loaderData
      ? `${loaderData.archetype.name} decklist · ${loaderData.player.name} — Abstract Pauper`
      : "Decklist not found — Abstract Pauper",
  },
];

export default function Deck({ loaderData: deck }: Route.ComponentProps) {
  return (
    <>
      <section className="page-intro">
        <p className="eyebrow">Captured decklist</p>
        <h1>{deck.archetype.name}</h1>
        <div className="deck-context">
          <Link to={`/players/${deck.player.slug}?view=season-1`}>
            {deck.player.name}
          </Link>
          <Link to={eventPath(deck.event.id)}>{deck.event.name}</Link>
          <span>{eventDate(deck.event.date)}</span>
        </div>
        <div className="deck-context">
          <Link to={`/archetypes/${deck.archetype.id}`}>
            All {deck.archetype.name} entries
          </Link>
          <a href={deck.url}>View source on Moxfield</a>
        </div>
        <p className="data-note">
          {deck.capturedOn
            ? `Captured ${eventDate(deck.capturedOn)}.`
            : "Capture date unknown."}{" "}
          This list may differ from the deck played at the event.
        </p>
      </section>
      <DeckViewer main={deck.main} sideboard={deck.sideboard} />
    </>
  );
}
