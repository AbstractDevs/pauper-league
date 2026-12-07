import type { History } from "./history";
import type { ArchetypeConfiguration } from "./archetype-configuration";
import { archetypeColorProfile, type CardMana } from "./archetype-colors";

export function buildArchetypeTiles(
  history: History,
  archetypes: readonly ArchetypeConfiguration[],
  cards: readonly CardMana[]
) {
  const registrations = history.events.flatMap((event) => event.registrations);
  return archetypes
    .flatMap((archetype) => {
      const entries = registrations.filter((entry) =>
        archetype.sourceLabels.includes(entry.archetype)
      );
      return entries.length
        ? [
            {
              archetype,
              entries: entries.length,
              pilots: new Set(entries.map((entry) => entry.playerId)).size,
              profile: archetypeColorProfile(history, archetype, cards),
            },
          ]
        : [];
    })
    .sort(
      (a, b) =>
        b.entries - a.entries ||
        a.archetype.name.localeCompare(b.archetype.name)
    );
}
