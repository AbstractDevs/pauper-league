import { expect, it } from "vitest";
import { Effect, Layer } from "effect";
import {
  InvalidLeagueData,
  LeagueData,
  leagueOverview,
  staticLeagueData,
} from "./league";

it("reports invalid input as a typed application failure", async () => {
  const result = await Effect.runPromise(
    leagueOverview.pipe(
      Effect.provide(staticLeagueData({ bad: true })),
      Effect.catchTag("InvalidLeagueData", (error) => Effect.succeed(error))
    )
  );
  expect(result).toBeInstanceOf(InvalidLeagueData);
});

it("allows a different implementation without changing the consumer", async () => {
  const replacement = Layer.succeed(LeagueData, {
    season: Effect.succeed({ id: "next", name: "Next season", events: [] }),
  });
  const result = await Effect.runPromise(
    leagueOverview.pipe(Effect.provide(replacement))
  );
  expect(result.season.name).toBe("Next season");
  expect(result.summary.events).toBe(0);
});
