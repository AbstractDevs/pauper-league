import { expect, it } from "vitest";
import configuration from "../data/archetypes.json";
import { validateArchetypes } from "./archetype-configuration";
import { artworkFor, cropPosition } from "./archetype-artwork";

const printingId = "00000000-0000-4000-8000-000000000001";
const record = {
  id: "test",
  name: "Display name",
  sourceLabels: ["Original label"],
};
it("configures all 27 archetypes without requiring cards", () => {
  const records = validateArchetypes(configuration);
  expect(records).toHaveLength(27);
  expect(
    validateArchetypes([{ ...record, featuredCard: null }])[0]?.featuredCard
  ).toBeNull();
  expect(validateArchetypes([record])[0]?.featuredCard).toBeUndefined();
  expect(artworkFor(record)).toBeUndefined();
});
it("defaults every missing crop coordinate independently", () => {
  expect(cropPosition({ printingId }, "wide")).toBe("50% 50%");
  const card = {
    printingId,
    crops: { wide: { y: 20 }, square: { x: 0, y: 100 } },
  };
  expect(cropPosition(card, "wide")).toBe("50% 20%");
  expect(cropPosition(card, "square")).toBe("0% 100%");
});
it("validates exact printing IDs, crop bounds and unambiguous mappings", () => {
  expect(() =>
    validateArchetypes([
      { ...record, featuredCard: { printingId: "Myr Enforcer" } },
    ])
  ).toThrow();
  expect(() =>
    validateArchetypes([
      { ...record, featuredCard: { printingId, crops: { wide: { y: 101 } } } },
    ])
  ).toThrow();
  expect(() => validateArchetypes([record, record])).toThrow(
    "Duplicate archetype ID"
  );
  expect(() =>
    validateArchetypes([record, { ...record, id: "second" }])
  ).toThrow("Duplicate archetype source label");
});
it("never displays stale artwork after removal, a printing change or a face change", () => {
  const assets = [
    {
      key: `${printingId}-front`,
      name: "Example",
      set: "test",
      collectorNumber: "1",
      artist: "Artist",
      sourceUrl: "https://scryfall.com",
      image: "cards/example.jpg",
    },
  ];
  expect(
    artworkFor({ ...record, featuredCard: { printingId } }, assets)
  ).toEqual(assets[0]);
  expect(artworkFor({ ...record, featuredCard: null }, assets)).toBeUndefined();
  expect(
    artworkFor(
      { ...record, featuredCard: { printingId, face: "back" } },
      assets
    )
  ).toBeUndefined();
  expect(
    artworkFor(
      {
        ...record,
        featuredCard: { printingId: "00000000-0000-4000-8000-000000000002" },
      },
      assets
    )
  ).toBeUndefined();
});
