import { readFile, writeFile, rename } from "node:fs/promises";
import { Schema } from "effect";
import { History } from "../app/domain/history.ts";
import { validateArchetypes } from "../app/domain/archetype-configuration.ts";
import {
  firstArchetypeDeck,
  calculateManaProfile,
  type CardMana,
} from "../app/domain/archetype-colors.ts";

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
for (let start = 0; start < names.length; start += 75) {
  if (start) await new Promise((resolve) => setTimeout(resolve, 120));
  const response = await fetch("https://api.scryfall.com/cards/collection", {
    method: "POST",
    headers: {
      "User-Agent": "PauperLeague/1.0",
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      identifiers: names.slice(start, start + 75).map((name) => ({ name })),
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok)
    throw new Error(`Scryfall mana lookup failed: ${response.status}`);
  const result = Schema.decodeUnknownSync(Response)(await response.json());
  if (result.not_found.length)
    throw new Error(`Cards not found: ${JSON.stringify(result.not_found)}`);
  for (const name of names.slice(start, start + 75)) {
    const card = result.data.find(
      (candidate) =>
        candidate.name.toLowerCase() === name.toLowerCase() ||
        candidate.card_faces?.some(
          (face) => face.name.toLowerCase() === name.toLowerCase()
        )
    );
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
