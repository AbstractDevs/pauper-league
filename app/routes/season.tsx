import { Link } from "react-router";
import { Badge } from "~/components/ui/badge";
import { loadOverview } from "~/services/overview.server";
import { eventDate } from "~/lib/date";
import type { Route } from "./+types/season";

export const meta: Route.MetaFunction = () => [
  { title: "Season 0 — Abstract Pauper" },
];
export const loader = () => loadOverview();
export default function Season({
  loaderData: { season, summary },
}: Route.ComponentProps) {
  return (
    <>
      <section className="page-intro">
        <Link to="/">League home</Link>
        <p className="eyebrow">June–December 2026 · Complete</p>
        <h1>Season 0</h1>
        <p>
          {summary.players} players, {summary.events} events, and{" "}
          {summary.archetypes.length} archetypes.
        </p>
        <Link to="/leaderboards">View season standings</Link>
      </section>
      <section id="events" className="section-block">
        <div className="section-heading">
          <h2>Events</h2>
          <Badge variant="outline" className="text-sm h-7">
            Season 0
          </Badge>
        </div>
        <section
          className="table-scroll"
          aria-label="Season 0 events table"
          // Keyboard users need focus here to scroll the wide table.
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
        >
          <table>
            <caption className="sr-only">Completed Season 0 events</caption>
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
                  <th scope="row">{event.name}</th>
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
          <p>Archetype names follow the source exports.</p>
        </div>
        <div className="archetype-grid">
          {summary.archetypes.map((a) => (
            <article className="archetype-card" key={a.name}>
              <h3>{a.name}</h3>
              <p>
                {a.entries} {a.entries === 1 ? "entry" : "entries"}{" "}
                <span>·</span> {a.pilots} {a.pilots === 1 ? "pilot" : "pilots"}
              </p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
