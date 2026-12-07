import type { DeckSnapshot } from "./history";

export type CardPreview = {
  typeLine: string;
  manaCost: string;
  image?: string;
  url: string;
};

export type DeckCard = (typeof DeckSnapshot.Type)["main"][number] & {
  preview?: CardPreview;
};

const cardTypes = [
  "Creature",
  "Planeswalker",
  "Battle",
  "Instant",
  "Sorcery",
  "Artifact",
  "Enchantment",
  "Land",
  "Other",
] as const;

export function groupMainDeck(cards: readonly DeckCard[]) {
  const groups = new Map<(typeof cardTypes)[number], DeckCard[]>();
  for (const card of cards) {
    const types = card.preview?.typeLine.split(" — ")[0]?.split(" ");
    const type = cardTypes.find((type) => types?.includes(type)) ?? "Other";
    const entries = groups.get(type) ?? [];
    entries.push(card);
    groups.set(type, entries);
  }
  return cardTypes.flatMap((type) => {
    const entries = groups.get(type);
    return entries ? [{ type, entries }] : [];
  });
}

export function cardCount(cards: readonly DeckCard[]) {
  return cards.reduce((total, card) => total + card.quantity, 0);
}

export function deckPath(id: string) {
  return `/decks/${id}`;
}

export function eventPath(id: string) {
  return `/events/${id}`;
}
