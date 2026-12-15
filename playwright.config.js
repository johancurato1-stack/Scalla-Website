import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/browser",
  fullyParallel: false,
  reporter: "list",
  use: {
    ...devices["Desktop Chrome"],
    browserName: "chromium",
    baseURL: "http://127.0.0.1:5500",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    trace: "on"
  },
  workers: 1,
  timeout: 120_000,
  expect: { timeout: 10_000 }
});
