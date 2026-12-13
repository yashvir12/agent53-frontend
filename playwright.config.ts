import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: process.env.E2E_BASE_URL || "http://localhost:3000",
    headless: true,
    viewport: { width: 1440, height: 900 },
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], channel: "chrome" },
    },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : [
        {
          command: "..\\backend\\.venv\\Scripts\\uvicorn.exe app.main:app --port 8000",
          cwd: "../backend",
          url: "http://127.0.0.1:8000/api/v1/health",
          reuseExistingServer: !process.env.CI,
          timeout: 30000,
        },
        {
          command: "npm run dev -- -p 3000",
          url: "http://localhost:3000/api/v1/health",
          reuseExistingServer: !process.env.CI,
          timeout: 60000,
        },
      ],
});
