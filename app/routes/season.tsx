import { ArchetypeTileSizeToggle } from "~/components/archetype-tile-size";
import { ArchetypeTile } from "~/components/archetype-tile";
import { loadArchetypeTiles } from "~/services/archetype-tiles.server";
import { Link } from "react-router";
import { Badge } from "~/components/ui/badge";
import { loadOverview } from "~/services/overview.server";
import { eventPath } from "~/domain/deck";
import { eventDate } from "~/lib/date";
import type { Route } from "./+types/season";

export const meta: Route.MetaFunction = () => [
  { title: "Season 1 — Abstract Pauper" },
];
export const loader = async () => {
  const overview = await loadOverview();
  return {
    ...overview,
    tiles: loadArchetypeTiles(),
  };
};
export default function Season({
  loaderData: { season, summary, tiles },
}: Route.ComponentProps) {
  return (
    <>
      <section className="page-intro">
        <Link to="/">League home</Link>
        <p className="eyebrow">June–December 2026 · Complete</p>
        <h1>Season 1</h1>
        <p>
          {summary.players} players, {summary.events} events, and {tiles.length}{" "}
          archetypes.
        </p>
        <Link to="/leaderboards">View season standings</Link>
      </section>
      <section id="events" className="section-block">
        <div className="section-heading">
          <h2>Events</h2>
          <Badge variant="outline" className="text-sm h-7">
            Season 1
          </Badge>
        </div>
        <section
          className="table-scroll"
          aria-label="Season 1 events table"
          // Keyboard users need focus here to scroll the wide table.
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
        >
          <table>
            <caption className="sr-only">Completed Season 1 events</caption>
            <thead>
              <tr>
                <th scope="col">Event</th>
                <th scope="col">Date</th>
                <th scope="col">Players</th>
                <th scope="col">Played matches</th>
                <th scope="col">Decklists</th>
              </tr>
            </thead>
            <tbody>
              {[...season.events].reverse().map((event) => (
                <tr key={event.id}>
                  <th scope="row">
                    <Link to={eventPath(event.id)}>{event.name}</Link>
                  </th>
                  <td>{eventDate(event.date)}</td>
                  <td>{event.entries.length}</td>
                  <td>{event.playedMatches}</td>
                  <td>
                    {event.entries.filter((e) => e.hasDecklist).length} /{" "}
                    {event.entries.length}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <p className="data-note">
          Played matches exclude byes. Decklist coverage counts captured lists;
          linked lists may have changed after the event.
        </p>
      </section>
      <section id="archetypes" className="section-block">
        <div className="section-heading">
          <h2>Deck archetypes</h2>
          <ArchetypeTileSizeToggle />
        </div>
        <p className="archetype-color-note">
          Color bars use main-deck mana symbols from each archetype’s earliest
          captured decklist, weighted by card quantity. Hybrid symbols split
          between colors; sideboards are excluded.
        </p>
        <div className="archetype-grid" id="archetype-grid">
          {tiles.map((tile) => (
            <ArchetypeTile key={tile.archetype.id} {...tile} />
          ))}
        </div>
      </section>
    </>
  );
}
