import { Link } from "react-router";
import { BookOpen, Layers3, Users } from "lucide-react";
import { Badge } from "~/components/ui/badge";
import { buttonVariants } from "~/components/ui/button";
import { loadOverview } from "~/services/overview.server";
import { eventDate } from "~/lib/date";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = () => [
  { title: "Abstract Pauper — a league for the curious" },
  {
    name: "description",
    content:
      "Explore our Pauper league: the people, decks, and games of Season 0. A place to play, learn, and discover together.",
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
          <p className="eyebrow">Abstract Games · MTG Pauper League</p>
          <h1>
            Common cards.
            <br />
            <em>Uncommon possibilities.</em>
          </h1>
          <p className="hero-description">
            A table full of ideas. A new deck to try. Something to learn from
            every game. Welcome to our corner of Pauper.
          </p>
          <Link
            className={buttonVariants({
              className: "hero-button h-12 px-6 text-base",
            })}
            to="/season-0"
          >
            Explore Season 0
          </Link>
          <div className="hero-footnote">
            <span className="small-line" />
            Our first season is in the books.
          </div>
        </div>
        <figure
          className="hero-art"
          aria-label="Three Pauper cards: Nihil Spellbomb, Malevolent Rumble, and Breath Weapon"
        >
          <div className="art-orbit" />
          <span className="art-caption">Small cards. Endless discoveries.</span>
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
          <div>
            <p className="eyebrow">Around the league</p>
            <h2>There’s more than one way to win.</h2>
          </div>
          <p>
            Try something different.
            <br />
            Find your next favorite deck.
          </p>
        </div>
        <div className="discovery-grid">
          <article className="discovery-card forest">
            <Layers3 aria-hidden="true" />
            <p className="eyebrow">The decks we brought</p>
            <h3>
              {summary.archetypes.length} archetypes.
              <br />
              Plenty of inspiration.
            </h3>
            <p>
              From familiar favorites to new experiments, explore the decks that
              made this season ours.
            </p>
            <Link to="/season-0#archetypes">Explore the archetypes</Link>
          </article>
          <article className="discovery-card">
            <Users aria-hidden="true" />
            <p className="eyebrow">The people at the table</p>
            <h3>
              {summary.players} players.
              <br />
              One shared curiosity.
            </h3>
            <p>
              {summary.entries} event entries across {summary.events}{" "}
              gatherings. Every new matchup was another chance to learn.
            </p>
            <Link to="/season-0#events">Look back at the events</Link>
          </article>
          <article className="discovery-card lavender">
            <BookOpen aria-hidden="true" />
            <p className="eyebrow">A growing library</p>
            <h3>
              What we learn,
              <br />
              we’ll share.
            </h3>
            <p>
              Deck guides, sideboard notes, videos, and stories from the table
              will find a home here.
            </p>
            <span className="quiet-label">
              Our first resources are still taking shape
            </span>
          </article>
        </div>
      </section>
      <section className="section-block recent-section">
        <div>
          <p className="eyebrow">From the table</p>
          <h2>
            A season of
            <br />
            showing up.
          </h2>
          <p>
            Seven events, countless decisions.
            <br />
            Here’s where we left off.
          </p>
          <Link to="/season-0">See the season overview</Link>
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
        A first look at Season 0. Based on {summary.events} completed events and{" "}
        {summary.capturedDecklists} captured decklists out of {summary.entries}{" "}
        entries. Match counts exclude byes. More history and analysis are on the
        way.
      </aside>
    </>
  );
}
