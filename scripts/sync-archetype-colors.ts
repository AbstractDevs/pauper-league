import { readFile, writeFile, rename } from "node:fs/promises";
import { Schema } from "effect";
import { History } from "../app/domain/history.ts";
import { validateArchetypes } from "../app/domain/archetype-configuration.ts";
import {
  firstArchetypeDeck,
  calculateManaProfile,
  type CardMana,
} from "../app/domain/archetype-colors.ts";

import {
  findScryfallCard,
  scryfallCardBatches,
} from "./lib/scryfall-collection.ts";

const history = Schema.decodeUnknownSync(History)(
  JSON.parse(await readFile("app/data/history-1.json", "utf8"))
);
const archetypes = validateArchetypes(
  JSON.parse(await readFile("app/data/archetypes.json", "utf8"))
);
const decks = archetypes.flatMap((archetype) => {
  const selected = firstArchetypeDeck(history, archetype);
  return selected?.registration.deck.status === "captured"
    ? [selected.registration.deck.snapshot]
    : [];
});
const names = [
  ...new Set(decks.flatMap((deck) => deck.main.map((card) => card.name))),
].sort();
const Face = Schema.Struct({
  name: Schema.String,
  mana_cost: Schema.optionalKey(Schema.String),
});
const Response = Schema.Struct({
  data: Schema.Array(
    Schema.Struct({
      id: Schema.String,
      name: Schema.String,
      mana_cost: Schema.optionalKey(Schema.String),
      card_faces: Schema.optionalKey(Schema.Array(Face)),
    })
  ),
  not_found: Schema.Array(Schema.Unknown),
});
const cards: CardMana[] = [];
for await (const { batch, result } of scryfallCardBatches(
  names,
  Schema.decodeUnknownSync(Response)
)) {
  if (result.not_found.length)
    throw new Error(`Cards not found: ${JSON.stringify(result.not_found)}`);
  for (const name of batch) {
    const card = findScryfallCard(result.data, name);
    if (!card)
      throw new Error(`No matching card metadata returned for ${name}`);
    cards.push({
      name,
      id: card.id,
      manaCost: card.mana_cost ?? card.card_faces?.[0]?.mana_cost ?? "",
    });
  }
}
// Missing data must fail; it must never make an unknown deck look colorless.
for (const deck of decks) calculateManaProfile(deck.main, cards);
const output = "app/data/card-mana.json";
await writeFile(
  `${output}.tmp`,
  JSON.stringify(
    cards.sort((a, b) => a.name.localeCompare(b.name)),
    null,
    2
  ) + "\n"
);
await rename(`${output}.tmp`, output);
console.log(
  `Saved mana costs for ${cards.length} cards across ${decks.length} representative decklists.`
);
