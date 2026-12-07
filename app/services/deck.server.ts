import previews from "../data/card-previews.json";
import { archetypeForLabel } from "../domain/archetype";
import { groupMainDeck, type CardPreview, type DeckCard } from "../domain/deck";
import { playerSlug } from "../domain/player-slug";
import { capturedDecks, history } from "./history.server";

const cardPreviews = new Map<string, CardPreview>(Object.entries(previews));

export function loadDeck(id: string) {
  const deck = capturedDecks.get(id);
  if (!deck) return null;
  const { event, registration, snapshot } = deck;
  const player = history.players.find(
    (player) => player.id === registration.playerId
  );
  if (!player) throw new Error(`Unknown player: ${registration.playerId}`);
  const withPreview = (card: DeckCard): DeckCard => {
    const preview = cardPreviews.get(card.name);
    return preview ? { ...card, preview } : card;
  };
  return {
    archetype: archetypeForLabel(registration.archetype),
    event: { id: event.id, name: event.name, date: event.date },
    player: { name: registration.playerName, slug: playerSlug(player.name) },
    main: groupMainDeck(snapshot.main.map(withPreview)),
    sideboard: snapshot.sideboard.map(withPreview),
    capturedOn: snapshot.capturedOn,
    url: snapshot.url,
  };
}
