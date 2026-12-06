import { Link } from "react-router";
import { Layers3, Users } from "lucide-react";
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
        <figure
          className="hero-art"
          aria-label="Three Pauper cards: Nihil Spellbomb, Malevolent Rumble, and Breath Weapon"
        >
          <img
            className="playing-card card-left"
            src={`${import.meta.env.BASE_URL}cards/nihil-spellbomb.jpg`}
            alt=""
          />
          <img
            className="playing-card card-right"
            src={`${import.meta.env.BASE_URL}cards/breath-weapon.jpg`}
            alt=""
          />
          <img
            className="playing-card card-center"
            src={`${import.meta.env.BASE_URL}cards/malevolent-rumble.jpg`}
            alt=""
          />
        </figure>
      </section>
      <section className="season-strip" aria-label="Season 0 at a glance">
        <div>
          <Badge variant="outline" className="text-sm h-7">
            Season 0 · Complete
          </Badge>
          <p>June–December 2026</p>
        </div>
        <dl>
          {[
            [summary.events, "events"],
            [summary.players, "players"],
            [summary.archetypes.length, "archetypes"],
            [summary.playedMatches, "matches played"],
          ].map(([value, label]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="section-block">
        <div className="section-heading">
          <h2>Season 0 overview</h2>
        </div>
        <div className="discovery-grid">
          <article className="discovery-card forest">
            <Layers3 aria-hidden="true" />
            <h3>{summary.archetypes.length} archetypes</h3>
            <Link to="/season-0#archetypes">View archetypes</Link>
          </article>
          <article className="discovery-card">
            <Users aria-hidden="true" />
            <h3>{summary.players} players</h3>
            <p>
              {summary.entries} event entries across {summary.events} events.
            </p>
            <Link to="/season-0#events">View events</Link>
          </article>
        </div>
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
