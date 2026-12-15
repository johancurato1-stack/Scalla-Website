import { test, expect } from "@playwright/test";

test("homepage, About, and Explore load on VS Code Live Server", async ({ page }) => {
  const browserErrors = [];
  const uncaughtErrors = [];

  page.on("console", (message) => {
    if (message.type() === "error") browserErrors.push(message.text());
  });
  page.on("pageerror", (error) => uncaughtErrors.push(error.message));

  const timings = [];
  async function recordLoadTiming() {
    timings.push(await page.evaluate(() => {
      const navigation = performance.getEntriesByType("navigation")[0];
      return {
        url: location.href,
        domContentLoadedMs: Math.round(navigation.domContentLoadedEventEnd),
        loadMs: Math.round(navigation.loadEventEnd),
        responseMs: Math.round(navigation.responseEnd - navigation.requestStart)
      };
    }));
  }

  await page.goto("/");
  await expect(page).toHaveTitle(/Scalla/);
  await expect(page.getByRole("heading", { name: /Find a Boarding House/ })).toBeVisible();
  await recordLoadTiming();

  await page.getByRole("link", { name: "About", exact: true }).click();
  await expect(page).toHaveURL(/pages\/about\.html$/);
  await expect(page.getByRole("heading", { name: "About Scalla" })).toBeVisible();
  await recordLoadTiming();

  await page.getByRole("link", { name: "Explore", exact: true }).click();
  await expect(page).toHaveURL(/pages\/explore\.html$/);
  await expect(page.getByRole("heading", { name: "Featured Properties" })).toBeVisible();
  await recordLoadTiming();

  console.log("Navigation timings:", JSON.stringify(timings));
  console.log("Browser console errors:", JSON.stringify(browserErrors));
  console.log("Uncaught page errors:", JSON.stringify(uncaughtErrors));
  expect(uncaughtErrors).toEqual([]);
});
