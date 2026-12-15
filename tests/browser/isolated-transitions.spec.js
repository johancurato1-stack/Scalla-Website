import { test, expect } from "@playwright/test";
import { writeFile } from "node:fs/promises";

const runsPerRoute = 40;
test.use({ video: "on", trace: "on" });

async function installTransitionDiagnostics(page) {
  const errors = [];
  const failedRequests = [];
  const responses = [];
  page.on("pageerror", (error) => errors.push({ url: page.url(), message: error.message }));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push({ url: page.url(), console: message.text() });
  });
  page.on("requestfailed", (request) => failedRequests.push({ url: request.url(), error: request.failure()?.errorText }));
  page.on("response", (response) => {
    if (response.request().isNavigationRequest()) responses.push({ url: response.url(), status: response.status() });
  });

  await page.addInitScript(() => {
    const key = "scalla-phase2-diagnostics";
    const record = (item) => {
      const items = JSON.parse(sessionStorage.getItem(key) || "[]");
      items.push({ at: performance.now(), url: location.href, ...item });
      sessionStorage.setItem(key, JSON.stringify(items));
    };
    window.__scallaVT = { state: "awaiting-pagereveal", animationSamples: [], longTasks: [] };

    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) window.__scallaVT.longTasks.push({ start: entry.startTime, duration: entry.duration });
      }).observe({ type: "longtask", buffered: true });
    } catch { /* Long Task API is optional. */ }

    window.addEventListener("pageswap", (event) => {
      const transition = event.viewTransition;
      record({ event: "pageswap", hasViewTransition: Boolean(transition), navigationType: event.activation?.navigationType ?? null });
      if (transition) {
        Promise.resolve(transition.ready).then(() => record({ event: "outgoing-ready" }), (error) => record({ event: "outgoing-ready-rejected", error: String(error) }));
        Promise.resolve(transition.finished).then(() => record({ event: "outgoing-finished" }), (error) => record({ event: "outgoing-aborted", error: String(error) }));
      }
    });

    window.addEventListener("pagereveal", (event) => {
      const transition = event.viewTransition;
      window.__scallaVT.state = transition ? "running" : "skipped";
      window.__scallaVT.navigationType = event.activation?.navigationType ?? performance.getEntriesByType("navigation")[0]?.type ?? null;
      window.__scallaVT.activeAtReveal = Boolean(document.activeViewTransition);
      record({ event: "pagereveal", hasViewTransition: Boolean(transition), navigationType: window.__scallaVT.navigationType, activeAtReveal: window.__scallaVT.activeAtReveal });
      if (!transition) return;

      Promise.resolve(transition.ready).then(() => record({ event: "incoming-ready" }), (error) => record({ event: "incoming-ready-rejected", error: String(error) }));
      Promise.resolve(transition.updateCallbackDone).then(() => record({ event: "update-callback-done" }), (error) => record({ event: "update-callback-rejected", error: String(error) }));
      Promise.resolve(transition.finished).then(
        () => { window.__scallaVT.state = "finished"; record({ event: "incoming-finished" }); },
        (error) => { window.__scallaVT.state = "aborted"; record({ event: "incoming-aborted", error: String(error) }); }
      );

      let samples = 0;
      const sample = () => {
        const animations = document.getAnimations().map((animation) => ({
          name: animation.animationName ?? null,
          state: animation.playState,
          keyframes: animation.effect?.getKeyframes().map((frame) => Object.keys(frame).filter((name) => !["offset", "computedOffset", "easing", "composite"].includes(name))) ?? []
        }));
        window.__scallaVT.animationSamples.push(animations);
        if (++samples < 6) requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
  });

  return { errors, failedRequests, responses };
}

async function waitForTransitionOutcome(page) {
  await page.waitForFunction(() => window.__scallaVT?.state === "finished" || window.__scallaVT?.state === "skipped" || window.__scallaVT?.state === "aborted", null, { timeout: 5000 });
}

async function runUserClick(page, sourcePath, linkName, expectedPath) {
  const diagnostics = await installTransitionDiagnostics(page);
  const navigationStart = Date.now();
  await page.goto(sourcePath);
  await expect(page.locator("header.site-header")).toBeVisible();
  await page.evaluate(() => sessionStorage.removeItem("scalla-phase2-diagnostics"));
  await page.screenshot({ path: test.info().outputPath("outgoing.png"), fullPage: true });

  await page.locator(".primary-navigation").getByRole("link", { name: linkName, exact: true }).click();
  await expect(page).toHaveURL(new RegExp(expectedPath));
  await expect(page.locator("main")).toBeVisible();
  await waitForTransitionOutcome(page);
  const incoming = await page.evaluate(() => ({
    url: location.href,
    navigation: performance.getEntriesByType("navigation")[0]?.toJSON(),
    transition: window.__scallaVT,
    events: JSON.parse(sessionStorage.getItem("scalla-phase2-diagnostics") || "[]")
  }));
  await page.screenshot({ path: test.info().outputPath("incoming.png"), fullPage: true });
  const result = { navigationElapsedMs: Date.now() - navigationStart, incoming, ...diagnostics };
  await writeFile(test.info().outputPath("transition-diagnostics.json"), JSON.stringify(result, null, 2));
  await test.info().attach("navigation-diagnostics.json", { body: JSON.stringify(result, null, 2), contentType: "application/json" });
}

for (let iteration = 1; iteration <= runsPerRoute; iteration++) {
  test(`isolated About → Explore user click #${iteration}`, async ({ page }) => {
    await runUserClick(page, "/pages/about.html", "Explore", "pages/explore\\.html$");
  });

  test(`isolated Help → Explore user click #${iteration}`, async ({ page }) => {
    await runUserClick(page, "/pages/help.html", "Explore", "pages/explore\\.html$");
  });
}

test("direct URL navigation control does not claim a user-click transition", async ({ page }) => {
  const diagnostics = await installTransitionDiagnostics(page);
  await page.goto("/pages/about.html");
  await page.goto("/pages/explore.html");
  const result = await page.evaluate(() => ({
    url: location.href,
    transition: window.__scallaVT,
    events: JSON.parse(sessionStorage.getItem("scalla-phase2-diagnostics") || "[]")
  }));
  await writeFile(test.info().outputPath("transition-diagnostics.json"), JSON.stringify({ result, ...diagnostics }, null, 2));
  await test.info().attach("direct-navigation-control.json", { body: JSON.stringify({ result, ...diagnostics }, null, 2), contentType: "application/json" });
});

test("isolated Back and Forward navigation control", async ({ page }) => {
  const diagnostics = await installTransitionDiagnostics(page);
  await page.goto("/pages/about.html");
  await page.locator(".primary-navigation").getByRole("link", { name: "Explore", exact: true }).click();
  await waitForTransitionOutcome(page);
  await page.goBack();
  await waitForTransitionOutcome(page);
  await page.goForward();
  await waitForTransitionOutcome(page);
  const result = await page.evaluate(() => ({
    url: location.href,
    transition: window.__scallaVT,
    navigation: performance.getEntriesByType("navigation")[0]?.toJSON(),
    events: JSON.parse(sessionStorage.getItem("scalla-phase2-diagnostics") || "[]")
  }));
  await writeFile(test.info().outputPath("transition-diagnostics.json"), JSON.stringify({ result, ...diagnostics }, null, 2));
  await test.info().attach("back-forward-diagnostics.json", { body: JSON.stringify({ result, ...diagnostics }, null, 2), contentType: "application/json" });
});

for (let iteration = 1; iteration <= 10; iteration++) {
  test(`rapid consecutive pointer navigation #${iteration}`, async ({ page }) => {
    const diagnostics = await installTransitionDiagnostics(page);
    await page.goto("/pages/about.html");
    const explore = await page.locator(".primary-navigation").getByRole("link", { name: "Explore", exact: true }).boundingBox();
    const about = await page.locator(".primary-navigation").getByRole("link", { name: "About", exact: true }).boundingBox();
    const clickResults = await Promise.allSettled([
      page.mouse.click(explore.x + explore.width / 2, explore.y + explore.height / 2),
      page.mouse.click(about.x + about.width / 2, about.y + about.height / 2)
    ]);
    await expect(page.locator("header.site-header")).toBeVisible();
    await page.waitForLoadState("load").catch(() => {});
    const result = await page.evaluate(() => ({
      url: location.href,
      transition: window.__scallaVT,
      navigation: performance.getEntriesByType("navigation")[0]?.toJSON(),
      events: JSON.parse(sessionStorage.getItem("scalla-phase2-diagnostics") || "[]")
    }));
    const report = { clickResults: clickResults.map((x) => x.status), result, ...diagnostics };
    await writeFile(test.info().outputPath("transition-diagnostics.json"), JSON.stringify(report, null, 2));
    await test.info().attach("rapid-navigation-diagnostics.json", { body: JSON.stringify(report, null, 2), contentType: "application/json" });
  });
}
