/** One base path for routing, assets, pre-rendering, and static preview. */
export function deploymentBase(value = "/"): string {
  if (!/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(value)) {
    throw new Error(
      "SITE_BASE_PATH must start and end with /, e.g. /pauper-league/"
    );
  }
  return value;
}
