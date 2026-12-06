import { expect, it } from "vitest";
import { deploymentBase } from "./deployment";
it("supports the repository path and future custom-domain root", () => {
  expect(deploymentBase()).toBe("/");
  expect(deploymentBase("/pauper-league/")).toBe("/pauper-league/");
});
it("rejects ambiguous or unsafe base paths", () => {
  for (const path of [
    "pauper-league",
    "/pauper-league",
    "/../",
    "https://example.com/",
  ])
    expect(() => deploymentBase(path)).toThrow();
});
