import type { Config } from "@react-router/dev/config";
import { deploymentBase } from "./app/lib/deployment.ts";
import { Schema } from "effect";
import { Season } from "./app/domain/season";
import { buildLeaderboard } from "./app/domain/leaderboard";
import season from "./app/data/season-1.json";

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
    ...players.map((player) => `/players/${encodeURIComponent(player.slug)}`),
  ],
} satisfies Config;
