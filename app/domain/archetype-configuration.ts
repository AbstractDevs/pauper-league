import { Schema } from "effect";

const Text = Schema.String.check(Schema.isMinLength(1));
const Position = Schema.Number.check(
  Schema.isBetween({ minimum: 0, maximum: 100 })
);
const Crop = Schema.Struct({
  x: Schema.optionalKey(Position),
  y: Schema.optionalKey(Position),
});
export const FeaturedCard = Schema.Struct({
  printingId: Schema.String.check(Schema.isUUID()),
  face: Schema.optionalKey(Schema.Literals(["front", "back"])),
  crops: Schema.optionalKey(
    Schema.Struct({
      wide: Schema.optionalKey(Crop),
      square: Schema.optionalKey(Crop),
    })
  ),
});
export const ArchetypeConfiguration = Schema.Struct({
  id: Schema.String.check(Schema.isPattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)),
  name: Text,
  sourceLabels: Schema.Array(Text).check(Schema.isMinLength(1)),
  featuredCard: Schema.optionalKey(Schema.NullOr(FeaturedCard)),
});
export type ArchetypeConfiguration = typeof ArchetypeConfiguration.Type;
export type FeaturedCard = typeof FeaturedCard.Type;

export function validateArchetypes(input: unknown) {
  const records = Schema.decodeUnknownSync(
    Schema.Array(ArchetypeConfiguration)
  )(input);
  const ids = new Set<string>();
  const labels = new Set<string>();
  for (const record of records) {
    if (ids.has(record.id))
      throw new Error(`Duplicate archetype ID: ${record.id}`);
    ids.add(record.id);
    for (const label of record.sourceLabels) {
      if (labels.has(label))
        throw new Error(`Duplicate archetype source label: ${label}`);
      labels.add(label);
    }
  }
  return records;
}
