import { Schema } from "effect";
import historyData from "../data/history-1.json";
import manaData from "../data/card-mana.json";
import { History } from "../domain/history";
import { archetypes } from "../domain/archetype";
import { buildArchetypeTiles } from "../domain/archetype-tiles";

const CardMana = Schema.Array(
  Schema.Struct({
    name: Schema.String,
    id: Schema.String,
    manaCost: Schema.String,
  })
);

/** Only compact profiles reach the page; full history and card metadata stay build-side. */
export function loadArchetypeTiles() {
  const history = Schema.decodeUnknownSync(History)(historyData);
  const cards = Schema.decodeUnknownSync(CardMana)(manaData);
  return buildArchetypeTiles(history, archetypes, cards);
}
