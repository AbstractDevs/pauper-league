import { Effect, Schema } from "effect";
import history from "../data/history-1.json";
import { History } from "../domain/history";
import { buildArchetype } from "../domain/archetype";
import { InvalidLeagueData } from "./league";

/** Build-time only: return just this archetype's entries and captured deck IDs. */
export function loadArchetype(id: string) {
  return Effect.runPromise(
    Schema.decodeUnknownEffect(History)(history).pipe(
      Effect.mapError(
        (cause) =>
          new InvalidLeagueData({
            message: "History data did not match the expected schema.",
            cause,
          })
      ),
      Effect.map((data) => buildArchetype(data, id))
    )
  );
}
