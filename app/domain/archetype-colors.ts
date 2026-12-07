import type { History } from "./history";
import type { ArchetypeConfiguration } from "./archetype-configuration";

const colors = ["W", "U", "B", "R", "G"] as const;
export type ManaColor = (typeof colors)[number] | "C";
export type ManaSegment = { color: ManaColor; weight: number };
export type CardMana = { name: string; id: string; manaCost: string };

/** Temporary rule: earliest captured registration, independent of input order. */
export function firstArchetypeDeck(
  history: History,
  archetype: ArchetypeConfiguration
) {
  return history.events
    .flatMap((event) =>
      event.registrations
        .filter(
          (registration) =>
            archetype.sourceLabels.includes(registration.archetype) &&
            registration.deck.status === "captured"
        )
        .map((registration) => ({ event, registration }))
    )
    .sort(
      (a, b) =>
        a.event.date.localeCompare(b.event.date) ||
        a.event.id.localeCompare(b.event.id) ||
        a.registration.id.localeCompare(b.registration.id)
    )[0];
}

/** Match MTG-Decks: count colored mana symbols, weighted by main-deck copies. */
export function calculateManaProfile(
  main: readonly { name: string; quantity: number }[],
  cards: readonly CardMana[]
): ManaSegment[] {
  const byName = new Map(cards.map((card) => [card.name.toLowerCase(), card]));
  const weights = new Map<string, number>(colors.map((color) => [color, 0]));
  for (const entry of main) {
    const card = byName.get(entry.name.toLowerCase());
    if (!card)
      throw new Error(
        `Missing mana metadata for ${entry.name}. Run npm run sync:archetype-colors.`
      );
    for (const match of card.manaCost.matchAll(/\{([^}]+)\}/g)) {
      const symbolColors = colors.filter((color) => match[1]!.includes(color));
      for (const color of symbolColors)
        weights.set(
          color,
          weights.get(color)! + entry.quantity / symbolColors.length
        );
    }
  }
  const profile = colors.flatMap((color) =>
    weights.get(color)! > 0 ? [{ color, weight: weights.get(color)! }] : []
  );
  return profile.length ? profile : [{ color: "C", weight: 1 }];
}

export function archetypeColorProfile(
  history: History,
  archetype: ArchetypeConfiguration,
  cards: readonly CardMana[]
) {
  const selected = firstArchetypeDeck(history, archetype);
  if (!selected || selected.registration.deck.status !== "captured")
    return null;
  return {
    segments: calculateManaProfile(
      selected.registration.deck.snapshot.main,
      cards
    ),
    source: {
      eventId: selected.event.id,
      eventName: selected.event.name,
      date: selected.event.date,
      registrationId: selected.registration.id,
      playerName: selected.registration.playerName,
    },
  };
}
