import type { History } from "./history";
import { playerSlug } from "./player-slug";

import configuration from "../data/archetypes.json" with { type: "json" };
import type { ArchetypeConfiguration } from "./archetype-configuration";

export const archetypes: readonly ArchetypeConfiguration[] = configuration;

export function archetypeForLabel(label: string) {
  const archetype = archetypes.find((item) =>
    item.sourceLabels.includes(label)
  );
  if (!archetype) throw new Error(`Unmapped archetype label: ${label}`);
  return archetype;
}

/** Registrations define participation even when no deck snapshot was captured. */
export function buildArchetype(history: History, id: string) {
  const archetype = archetypes.find((item) => item.id === id);
  if (!archetype) return null;
  const players = new Map(history.players.map((player) => [player.id, player]));
  const entries = history.events
    .flatMap((event) =>
      event.registrations
        .filter(
          (registration) => archetypeForLabel(registration.archetype).id === id
        )
        .map((registration) => {
          const player = players.get(registration.playerId);
          if (!player)
            throw new Error(`Unknown player: ${registration.playerId}`);
          return {
            id: `${event.id}/${registration.id}`,
            event: { id: event.id, name: event.name, date: event.date },
            player: { ...player, slug: playerSlug(player.name) },
            sourceLabel: registration.archetype,
            deck:
              registration.deck.status === "captured"
                ? {
                    status: "captured" as const,
                    main: registration.deck.snapshot.main,
                    sideboard: registration.deck.snapshot.sideboard,
                  }
                : { status: "missing" as const },
          };
        })
    )
    .sort(
      (a, b) =>
        b.event.date.localeCompare(a.event.date) ||
        a.player.name.localeCompare(b.player.name)
    );
  const pilots = [
    ...new Map(
      entries.map((entry) => [entry.player.id, entry.player])
    ).values(),
  ].sort((a, b) => a.name.localeCompare(b.name));
  return {
    ...archetype,
    seasonName: history.name,
    entries,
    pilots,
    capturedDecklists: entries.filter(
      (entry) => entry.deck.status === "captured"
    ).length,
  };
}
