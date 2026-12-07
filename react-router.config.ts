import type { Config } from "@react-router/dev/config";
import { deploymentBase } from "./app/lib/deployment.ts";
import { Schema } from "effect";
import { Season } from "./app/domain/season";
import { buildLeaderboard } from "./app/domain/leaderboard";
import { deckPath, eventPath } from "./app/domain/deck";
import { capturedDecks } from "./app/services/history.server";
import season from "./app/data/season-1.json";

import { archetypes } from "./app/domain/archetype";

import { validateArchetypes } from "./app/domain/archetype-configuration";
validateArchetypes(archetypes);

const base = deploymentBase(process.env.SITE_BASE_PATH);
const players = buildLeaderboard(Schema.decodeUnknownSync(Season)(season));

export default {
  ssr: false,
  basename: base,
  prerender: [
    "/",
    "/season-0",
    "/season-1",
    "/leaderboards",
    ...season.events.map((event) => eventPath(event.id)),
    ...[...capturedDecks.keys()].map(deckPath),
    ...archetypes.map((archetype) => `/archetypes/${archetype.id}`),
    ...players.map((player) => `/players/${encodeURIComponent(player.slug)}`),
  ],
} satisfies Config;
