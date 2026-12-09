import { Schema } from "effect";

const Text = Schema.String.check(Schema.isMinLength(1));
const Count = Schema.Number.check(
  Schema.isInt(),
  Schema.isGreaterThanOrEqualTo(0)
);
export const EventPlacement = Schema.Number.check(
  Schema.isInt(),
  Schema.isGreaterThan(0)
);
export const OpponentMatchWinRate = Schema.Number.check(
  Schema.isGreaterThanOrEqualTo(0),
  Schema.isLessThanOrEqualTo(1)
);
const Source = Schema.Struct({ path: Text, sha256: Text });
const Card = Schema.Struct({
  name: Text,
  quantity: Schema.Number.check(Schema.isInt(), Schema.isGreaterThan(0)),
});
export const DeckSnapshot = Schema.Struct({
  id: Text,
  source: Source,
  url: Text,
  capturedOn: Schema.NullOr(Text),
  eventTimeAccuracy: Schema.Literal("unverified"),
  rawText: Text,
  main: Schema.Array(Card),
  sideboard: Schema.Array(Card),
});
export const History = Schema.Struct({
  id: Text,
  name: Text,
  players: Schema.Array(Schema.Struct({ id: Text, name: Text })),
  events: Schema.Array(
    Schema.Struct({
      id: Text,
      name: Text,
      date: Text,
      source: Source,
      registrations: Schema.Array(
        Schema.Struct({
          id: Text,
          playerId: Text,
          playerName: Text,
          archetype: Text,
          placement: EventPlacement,
          opponentMatchWinRate: Schema.optionalKey(
            Schema.NullOr(OpponentMatchWinRate)
          ),
          dropped: Schema.Boolean,
          deck: Schema.Union([
            Schema.Struct({
              status: Schema.Literal("missing"),
              url: Schema.NullOr(Text),
            }),
            Schema.Struct({
              status: Schema.Literal("captured"),
              snapshot: DeckSnapshot,
            }),
          ]),
        })
      ),
      rounds: Schema.Array(
        Schema.Struct({
          id: Text,
          number: Count,
          matches: Schema.Array(
            Schema.Struct({
              id: Text,
              player1Id: Text,
              player2Id: Schema.NullOr(Text),
              player1Wins: Count,
              player2Wins: Count,
              draws: Count,
              reported: Schema.Boolean,
              bye: Schema.Boolean,
            })
          ),
        })
      ),
    })
  ),
});
export type History = typeof History.Type;
