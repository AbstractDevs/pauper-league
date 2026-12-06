import { Link } from "react-router";
import { ArrowUpRight, Layers3 } from "lucide-react";
import { Badge } from "~/components/ui/badge";
import { buttonVariants } from "~/components/ui/button";
import { loadOverview } from "~/services/overview.server";
import { eventDate } from "~/lib/date";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => [
  { title: "Abstract Pauper League" },
  {
    name: "description",
    content:
      "Season 0 events, player participation, and deck archetypes for the Abstract Games MTG Pauper League.",
  },
];
export const loader = () => loadOverview();

export default function Home({
  loaderData: { season, summary },
}: Route.ComponentProps) {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Abstract Games · Pauper</p>
          <h1>Abstract Pauper League</h1>
          <p className="hero-description">
            View Season 0 events, participation, and deck archetypes.
          </p>
          <Link
            className={buttonVariants({
              className: "hero-button h-12 px-6 text-base",
            })}
            to="/season-0"
          >
            View Season 0
          </Link>
        </div>
        <section className="season-summary" aria-label="Season 0 at a glance">
          <div>
            <Link to="/season-0" className="season-summary-heading">
              <Badge variant="outline" className="text-sm h-7">
                Season 0 · Complete
              </Badge>
            </Link>
            <p>June–December 2026</p>
          </div>
          <ul className="summary-links">
            {[
              {
                value: summary.players,
                label: "players",
                to: "/season-0#events",
              },
              {
                value: summary.events,
                label: "events",
                to: "/season-0#events",
              },
              {
                value: summary.archetypes.length,
                label: "archetypes",
                to: "/season-0#archetypes",
              },
              {
                value: summary.playedMatches,
                label: "matches",
                to: "/season-0#events",
              },
            ].map(({ value, label, to }) => (
              <li key={label}>
                <Link to={to} className="summary-link">
                  <span className="summary-value">{value}</span>
                  <span className="summary-label">{label}</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </section>
      <section className="section-block recent-section">
        <div>
          <h2>Recent events</h2>
          <Link to="/season-0#events">View all events</Link>
        </div>
        <div className="event-list">
          {[...season.events]
            .reverse()
            .slice(0, 3)
            .map((event) => (
              <article key={event.id}>
                <div className="event-icon">
                  <Layers3 aria-hidden="true" size={20} />
                </div>
                <div>
                  <p className="event-date">{eventDate(event.date)}</p>
                  <h3>{event.name}</h3>
                </div>
                <p className="event-meta">
                  {event.entries.length} players
                  <span>{event.playedMatches} matches played</span>
                </p>
              </article>
            ))}
        </div>
      </section>
      <aside className="data-note">
        Based on {summary.events} completed events and{" "}
        {summary.capturedDecklists} captured decklists out of {summary.entries}{" "}
        entries. Match counts exclude byes.
      </aside>
    </>
  );
}
