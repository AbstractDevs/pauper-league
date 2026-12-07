import {
  Links,
  Meta,
  NavLink,
  Outlet,
  Scripts,
  ScrollRestoration,
  isRouteErrorResponse,
} from "react-router";
import type { Route } from "./+types/root";
import { Layers3 } from "lucide-react";
import "./app.css";
import { archetypeTileSizeScript } from "~/lib/archetype-tile-size";
import { ThemeToggle, themeScript } from "~/components/theme-toggle";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@700&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: archetypeTileSizeScript }} />
        <Meta />
        <Links />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
export default function App() {
  return (
    <>
      <header className="site-header">
        <div className="shell header-inner">
          <NavLink to="/" className="wordmark">
            <Layers3 size={25} aria-hidden="true" />
            <span>
              abstract<span className="wordmark-light"> / pauper</span>
            </span>
          </NavLink>
          <div className="header-actions">
            <nav aria-label="Main navigation">
              <NavLink to="/" end>
                Home
              </NavLink>
              <NavLink to="/season-1">Season 1</NavLink>
              <NavLink to="/leaderboards">Leaderboards</NavLink>
            </nav>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main id="main" className="shell">
        <Outlet />
      </main>
      <footer className="shell site-footer">
        <p>An Abstract Games community project.</p>
        <p>
          Magic: The Gathering imagery © Wizards of the Coast.
          <br />
          Independent community site. Card images via Scryfall.
        </p>
      </footer>
    </>
  );
}
export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <main id="main" className="shell error-page">
      <h1>{notFound ? "Page not found" : "We couldn’t load this page"}</h1>
      <p>
        {notFound
          ? "This page may have moved."
          : "Please try again. If the problem continues, let an organizer know."}
      </p>
      <a href={import.meta.env.BASE_URL}>Return to the league</a>
    </main>
  );
}
