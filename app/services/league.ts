import { Context, Data, Effect, Layer, Schema } from "effect";
import { Season, summarizeSeason } from "../domain/season";

export class InvalidLeagueData extends Data.TaggedError("InvalidLeagueData")<{
  readonly message: string;
  readonly cause: unknown;
}> {}

export class LeagueData extends Context.Service<
  LeagueData,
  {
    readonly season: Effect.Effect<Season, InvalidLeagueData>;
  }
>()("pauper-league/LeagueData") {}

/** The static implementation validates unknown input at the application boundary. */
export function staticLeagueData(input: unknown) {
  return Layer.succeed(LeagueData, {
    season: Schema.decodeUnknownEffect(Season)(input).pipe(
      Effect.mapError(
        (cause) =>
          new InvalidLeagueData({
            message: "Season data did not match the expected schema.",
            cause,
          })
      )
    ),
  });
}

export const leagueOverview = Effect.gen(function* () {
  const data = yield* LeagueData;
  const season = yield* data.season;
  return { season, summary: summarizeSeason(season) };
});
