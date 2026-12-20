import { defineConfig } from "@playwright/test";

const port = 3180;
const localTestUrl = `http://127.0.0.1:${port}`;
const externalTestUrl = process.env.PLAYWRIGHT_BASE_URL;

export default defineConfig({
  testDir: "./tests/e2e", fullyParallel: false, workers: 1, retries: 0,
  use: { baseURL: externalTestUrl ?? localTestUrl, channel: process.env.PLAYWRIGHT_CHROMIUM_CHANNEL || undefined, viewport: { width: 1440, height: 1000 }, trace: "retain-on-failure" },
  webServer: externalTestUrl ? undefined : {
    command: `npm run dev -- --hostname 127.0.0.1 --port ${port}`,
    url: localTestUrl,
    reuseExistingServer: false,
    env: { GEMINI_API_KEY: "", GROQ_API_KEY: "", NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN: "" },
  },
});
