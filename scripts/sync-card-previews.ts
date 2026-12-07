import { writeFile, rename } from "node:fs/promises";
import { Schema } from "effect";
import history from "../app/data/history-1.json" with { type: "json" };
import { History } from "../app/domain/history.ts";
import type { CardPreview } from "../app/domain/deck.ts";

import {
  findScryfallCard,
  scryfallCardBatches,
} from "./lib/scryfall-collection.ts";

const ImageUris = Schema.Struct({
  normal: Schema.optionalKey(Schema.String),
});
const Details = {
  name: Schema.String,
  type_line: Schema.String,
  mana_cost: Schema.optionalKey(Schema.String),
  image_uris: Schema.optionalKey(ImageUris),
};
const Collection = Schema.Struct({
  data: Schema.Array(
    Schema.Struct({
      ...Details,
      scryfall_uri: Schema.String,
      card_faces: Schema.optionalKey(Schema.Array(Schema.Struct(Details))),
    })
  ),
});

const names = [
  ...new Set(
    Schema.decodeUnknownSync(History)(history).events.flatMap((event) =>
      event.registrations.flatMap(({ deck }) =>
        deck.status === "captured"
          ? [...deck.snapshot.main, ...deck.snapshot.sideboard].map(
              ({ name }) => name
            )
          : []
      )
    )
  ),
].sort();

const previews: Record<string, CardPreview> = {};
const missing: string[] = [];
for await (const { batch, result } of scryfallCardBatches(
  names,
  Schema.decodeUnknownSync(Collection)
)) {
  for (const name of batch) {
    const card = findScryfallCard(result.data, name);
    if (!card) {
      missing.push(name);
      continue;
    }
    const face =
      card.card_faces?.find(
        (face) => face.name.toLowerCase() === name.toLowerCase()
      ) ?? card.card_faces?.[0];
    const image = card.image_uris?.normal ?? face?.image_uris?.normal;
    previews[name] = {
      typeLine: face?.type_line ?? card.type_line,
      manaCost: face?.mana_cost ?? card.mana_cost ?? "",
      ...(image ? { image } : {}),
      url: card.scryfall_uri,
    };
  }
}

if (missing.length)
  console.warn(`Card metadata unavailable for: ${missing.join(", ")}`);
const output = "app/data/card-previews.json";
await writeFile(`${output}.tmp`, JSON.stringify(previews, null, 2) + "\n");
await rename(`${output}.tmp`, output);
console.log(
  `Saved preview metadata for ${Object.keys(previews).length} cards.`
);
