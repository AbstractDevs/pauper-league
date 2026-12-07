import { expect, it } from "vitest";
import { Schema } from "effect";
import historyData from "../data/history-1.json";
import mana from "../data/card-mana.json";
import { History } from "./history";
import { archetypes } from "./archetype";
import {
  archetypeColorProfile,
  calculateManaProfile,
  firstArchetypeDeck,
} from "./archetype-colors";

const history = Schema.decodeUnknownSync(History)(historyData);
it("weights symbols by copies, splits hybrids, and ignores generic costs and lands", () => {
  const main = [
    { name: "Blue", quantity: 4 },
    { name: "Hybrid", quantity: 2 },
    { name: "Land", quantity: 20 },
  ];
  const cards = [
    { name: "Blue", id: "1", manaCost: "{2}{U}{U}" },
    { name: "Hybrid", id: "2", manaCost: "{U/R}{G/P}{2/W}" },
    { name: "Land", id: "3", manaCost: "" },
  ];
  expect(calculateManaProfile(main, cards)).toEqual([
    { color: "W", weight: 2 },
    { color: "U", weight: 9 },
    { color: "R", weight: 1 },
    { color: "G", weight: 2 },
  ]);
});
it("distinguishes missing metadata from a fully colorless captured deck", () => {
  expect(
    calculateManaProfile(
      [{ name: "Artifact", quantity: 4 }],
      [{ name: "Artifact", id: "a", manaCost: "{3}{C}" }]
    )
  ).toEqual([{ color: "C", weight: 1 }]);
  expect(() =>
    calculateManaProfile([{ name: "Missing", quantity: 1 }], [])
  ).toThrow("Missing mana metadata");
  const archetype = archetypes.find((a) => a.id === "dimir-poison")!;
  expect(archetypeColorProfile(history, archetype, mana)).toBeNull();
});
it("chooses the earliest captured deck deterministically and skips missing registrations", () => {
  const archetype = archetypes.find((a) => a.id === "grixis-affinity")!;
  const first = firstArchetypeDeck(history, archetype)!;
  expect(first.event.date).toBe("2026-06-06");
  const reversed = {
    ...history,
    events: [...history.events].reverse().map((event) => ({
      ...event,
      registrations: [...event.registrations].reverse(),
    })),
  };
  const reordered = firstArchetypeDeck(reversed, archetype)!;
  expect(reordered.event.id).toBe(first.event.id);
  expect(reordered.registration).toEqual(first.registration);
  const withoutFirst: History = {
    ...history,
    events: history.events.map((event) => ({
      ...event,
      registrations: event.registrations.map((registration) =>
        event.id === first.event.id && registration.id === first.registration.id
          ? { ...registration, deck: { status: "missing", url: null } }
          : registration
      ),
    })),
  };
  expect(firstArchetypeDeck(withoutFirst, archetype)?.event.date).toBe(
    "2026-07-19"
  );
});
it("has complete mana metadata for all 26 archetypes with captured lists", () => {
  const profiles = archetypes.map((a) =>
    archetypeColorProfile(history, a, mana)
  );
  expect(profiles.filter(Boolean)).toHaveLength(26);
  expect(
    profiles.filter((p) =>
      p?.segments.some((s) => !Number.isFinite(s.weight) || s.weight <= 0)
    )
  ).toHaveLength(0);
});
