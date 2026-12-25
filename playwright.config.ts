import { defineConfig, devices } from "@playwright/test";

const appPort = Number(process.env.E2E_APP_PORT ?? 3000);
const mockPort = Number(process.env.E2E_MOCK_PORT ?? 54321);
const baseURL = `http://127.0.0.1:${appPort}`;
const skipBuild = process.env.E2E_SKIP_BUILD === "1";

function stringEnv(env: NodeJS.ProcessEnv) {
  return Object.fromEntries(
    Object.entries(env).filter(
      (entry): entry is [string, string] => typeof entry[1] === "string",
    ),
  );
}

const e2eEnv = {
  ...stringEnv(process.env),
  MOCK_SUPABASE_PORT: String(mockPort),
  NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${mockPort}`,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "local-mock-anon-key",
  NEXT_PUBLIC_DEMO_EMAIL: "demo@personal-journal.app",
  NEXT_PUBLIC_DEMO_PASSWORD: "InkIndex2026!",
  NEXT_PUBLIC_SITE_URL: baseURL,
  NEXT_TELEMETRY_DISABLED: "1",
};

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: [
    {
      command: "node tests/support/mock-supabase.mjs",
      url: `http://127.0.0.1:${mockPort}/__health`,
      reuseExistingServer: false,
      timeout: 30_000,
      env: e2eEnv,
    },
    {
      command: skipBuild
        ? `npm run start -- -H 127.0.0.1 -p ${appPort}`
        : `npm run build && npm run start -- -H 127.0.0.1 -p ${appPort}`,
      url: `${baseURL}/auth/login`,
      reuseExistingServer: false,
      timeout: 240_000,
      env: e2eEnv,
    },
  ],
});
