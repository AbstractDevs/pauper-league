import { index, route, type RouteConfig } from "@react-router/dev/routes";
export default [
  index("routes/home.tsx"),
  route("season-0", "routes/season-legacy.tsx"),
  route("season-1", "routes/season.tsx"),
  route("leaderboards", "routes/leaderboards.tsx"),
  route("players/:playerSlug", "routes/player.tsx"),
] satisfies RouteConfig;
