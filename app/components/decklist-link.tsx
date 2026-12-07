import { Link } from "react-router";
import { deckPath } from "~/domain/deck";

export function DecklistLink({ id, context }: { id: string; context: string }) {
  return (
    <Link className="decklist-link" to={deckPath(id)}>
      View captured decklist<span className="sr-only"> for {context}</span>
    </Link>
  );
}

export function DecklistMissing() {
  return (
    <p className="data-note">
      Decklist missing — no captured list is available for this entry.
    </p>
  );
}
