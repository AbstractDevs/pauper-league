import { cp, readdir, rm, stat } from "node:fs/promises";
import { resolve } from "node:path";
import { deploymentBase } from "../app/lib/deployment.ts";

const base = deploymentBase(process.env.SITE_BASE_PATH);
const output = resolve("build/client");
// React Router emits pre-rendered pages beneath basename. GitHub Pages mounts
// the artifact itself at that basename, so move those pages to the artifact root.
if (base !== "/") {
  const rendered = resolve(output, base.slice(1));
  await stat(resolve(rendered, "index.html"));
  for (const entry of await readdir(rendered)) {
    await cp(resolve(rendered, entry), resolve(output, entry), {
      recursive: true,
    });
  }
  await rm(rendered, { recursive: true });
}
await rm(resolve(output, "__spa-fallback.html"), { force: true });
