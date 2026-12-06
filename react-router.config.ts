import type { Config } from "@react-router/dev/config";
import { deploymentBase } from "./app/lib/deployment.ts";

export default {
  ssr: false,
  basename: deploymentBase(process.env.SITE_BASE_PATH),
  prerender: true,
} satisfies Config;
