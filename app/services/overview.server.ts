import { Effect } from "effect";
import season from "../data/season-1.json";
import { leagueOverview, staticLeagueData } from "./league";

/** Called by pre-rendered route loaders at build time. No server is deployed. */
export function loadOverview() {
  return Effect.runPromise(
    leagueOverview.pipe(Effect.provide(staticLeagueData(season)))
  );
}
