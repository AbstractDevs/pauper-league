import { Moon, Sun } from "lucide-react";

// Runs before paint so static pages use the saved theme before hydration.
export const themeScript = `(() => {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  let saved;
  try { saved = localStorage.getItem('pauper-theme'); } catch {}
  const apply = () => {
    document.documentElement.dataset.theme = saved === 'light' || saved === 'dark'
      ? saved : media.matches ? 'dark' : 'light';
  };
  apply();
  media.addEventListener('change', apply);
  window.addEventListener('pauper-theme-change', () => {
    saved = document.documentElement.dataset.theme;
  });
})();`;

export function ThemeToggle() {
  function toggleTheme() {
    const next =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("pauper-theme", next);
    } catch {
      /* Storage can be unavailable. */
    }
    window.dispatchEvent(new Event("pauper-theme-change"));
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleTheme}
      aria-label="Toggle color theme"
      aria-describedby="current-theme"
    >
      <Sun className="theme-sun" size={18} aria-hidden="true" />
      <Moon className="theme-moon" size={18} aria-hidden="true" />
      <span id="current-theme">
        <span className="theme-light-label">Light mode</span>
        <span className="theme-dark-label">Dark mode</span>
      </span>
    </button>
  );
}
