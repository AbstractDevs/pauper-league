import { Schema } from "effect";
import source from "../data/history-1.json";
import { History } from "../domain/history";

export const history = Schema.decodeUnknownSync(History)(source);

type HistoryEvent = History["events"][number];
type Registration = HistoryEvent["registrations"][number];
type CapturedDeck = Extract<Registration["deck"], { status: "captured" }>;

export const capturedDecks = new Map<
  string,
  {
    event: HistoryEvent;
    registration: Registration;
    snapshot: CapturedDeck["snapshot"];
  }
>();
for (const event of history.events) {
  for (const registration of event.registrations) {
    if (registration.deck.status !== "captured") continue;
    const { snapshot } = registration.deck;
    if (capturedDecks.has(snapshot.id))
      throw new Error(`Duplicate deck snapshot ID: ${snapshot.id}`);
    capturedDecks.set(snapshot.id, { event, registration, snapshot });
  }
}

export function capturedDeckId(eventId: string, playerId: string) {
  const registration = history.events
    .find((event) => event.id === eventId)
    ?.registrations.find((entry) => entry.playerId === playerId);
  return registration?.deck.status === "captured"
    ? registration.deck.snapshot.id
    : null;
}
