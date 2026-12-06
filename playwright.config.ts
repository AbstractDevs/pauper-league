import { defineConfig, devices } from "@playwright/test";
import { deploymentBase } from "./app/lib/deployment.ts";
const base = deploymentBase(process.env.SITE_BASE_PATH);
const port = Number(process.env.PORT || 4173);
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://127.0.0.1:${port}${base}`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    {
      name: "mobile",
      use: { ...devices["iPhone 13"], defaultBrowserType: "chromium" },
    },
  ],
  webServer: {
    command: "npm run preview",
    url: `http://127.0.0.1:${port}${base}`,
    reuseExistingServer: false,
  },
});
