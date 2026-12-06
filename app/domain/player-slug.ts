/** Public URLs use first name + last initial; identity remains the source player ID. */
export function playerSlug(name: string): string {
  const parts = name.trim().split(/\s+/);
  const clean = (value: string) =>
    value
      .normalize("NFKD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "")
      .replace(/^-+|-+$/g, "");
  const firstName = clean(parts[0] ?? "");
  const initial = clean(parts.at(-1) ?? "").charAt(0);
  if (parts.length < 2 || !firstName || !initial) {
    throw new Error(
      `Cannot create player URL for "${name}": expected a first name and last initial.`
    );
  }
  return `${firstName}-${initial}`;
}
