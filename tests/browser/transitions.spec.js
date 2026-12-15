import { test, expect } from "@playwright/test";
import fs from "node:fs/promises";
import path from "node:path";

const repetitions = 10;
test("repeated page transitions and rapid navigation diagnostics", async ({ page }) => {
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];
  const navigationTimings = [];
  const transitionEvents = [];
  const clickTimings = [];
  let activeScenario = "initial load";

  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push({ url: page.url(), text: message.text() });
  });
  page.on("pageerror", (error) => pageErrors.push({ scenario: activeScenario, url: page.url(), message: error.message }));
  page.on("requestfailed", (request) => failedRequests.push({ url: request.url(), error: request.failure()?.errorText }));
  page.on("load", async () => {
    try {
      navigationTimings.push(await page.evaluate(() => {
        const entry = performance.getEntriesByType("navigation")[0];
        return entry && {
          url: location.href,
          type: entry.type,
          responseMs: Math.round(entry.responseEnd - entry.requestStart),
          domContentLoadedMs: Math.round(entry.domContentLoadedEventEnd),
          loadMs: Math.round(entry.loadEventEnd)
        };
      }));
    } catch { /* The document may navigate again before timing collection completes. */ }
  });

  await page.addInitScript(() => {
    window.__scallaTransitionState = "waiting-for-pagereveal";

    window.addEventListener("pageswap", (event) => {
      window.__scallaOutgoingTransition = Boolean(event.viewTransition);
    });

    window.addEventListener("pagereveal", (event) => {
      const transition = event.viewTransition;
      window.__scallaTransitionObservation = {
        event: "pagereveal",
        hasViewTransition: Boolean(transition),
        navigationType: event.activation?.navigationType ?? performance.getEntriesByType("navigation")[0]?.type ?? null,
        restoredFromBackForwardCache: performance.getEntriesByType("navigation")[0]?.type === "back_forward",
        incomingMainName: document.querySelector("main") && getComputedStyle(document.querySelector("main")).viewTransitionName
      };
      if (!transition) {
        window.__scallaTransitionState = "skipped";
        return;
      }
      window.__scallaTransitionState = "running";

      Promise.resolve(transition.finished).then(
        () => { window.__scallaTransitionState = "finished"; },
        (error) => { window.__scallaTransitionState = "aborted"; window.__scallaTransitionObservation.error = String(error); }
      );

      requestAnimationFrame(() => {
        window.__scallaTransitionObservation.animations = document.getAnimations().map((animation) => ({
          name: animation.animationName ?? null,
          target: animation.effect?.target?.constructor?.name ?? null,
          pseudoElement: animation.effect?.target?.pseudoElement ?? null,
          currentTime: animation.currentTime,
          playState: animation.playState,
          keyframes: animation.effect?.getKeyframes().map((frame) => Object.keys(frame).filter((key) => !["computedOffset", "offset", "easing", "composite"].includes(key))) ?? []
        }));
      });
    });
  });

  const waitForAnimationsToSettle = async () => page.evaluate(async () => {
    await Promise.allSettled(document.getAnimations().map((animation) => animation.finished));
  });

  const recordDestinationTransition = async (scenario) => {
    transitionEvents.push(await page.evaluate((name) => ({
      scenario: name,
      url: location.href,
      state: window.__scallaTransitionState,
      outgoingOptIn: window.__scallaOutgoingTransition ?? null,
      ...(window.__scallaTransitionObservation ?? { event: "pagereveal-not-recorded" })
    }), scenario));
  };

  const open = async (relativePath) => {
    await page.goto(relativePath);
    await expect(page.locator("header.site-header")).toBeVisible();
    await expect(page.locator("main")).toBeVisible();
    await waitForAnimationsToSettle();
    await recordDestinationTransition(`setup ${relativePath}`);
  };

  const clickNav = async (label, expectedPath) => {
    const started = performance.now();
    await page.locator(".primary-navigation").getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(expectedPath));
    await expect(page.locator("header.site-header")).toBeVisible();
    await expect(page.locator("main")).toBeVisible();
    await waitForAnimationsToSettle();
    await recordDestinationTransition(`${activeScenario} / click ${label}`);
    clickTimings.push({ from: label, url: page.url(), elapsedMs: Math.round(performance.now() - started) });
  };

  const paths = [
    { name: "About → Explore", start: "/pages/about.html", from: "About", to: "Explore", target: "pages/explore\\.html" },
    { name: "Help → Explore", start: "/pages/help.html", from: "Help", to: "Explore", target: "pages/explore\\.html" },
    { name: "Explore → About", start: "/pages/explore.html", from: "Explore", to: "About", target: "pages/about\\.html" },
    { name: "Explore → Help", start: "/pages/explore.html", from: "Explore", to: "Help", target: "pages/help\\.html" },
    { name: "Home → Explore", start: "/", from: "Home", to: "Explore", target: "pages/explore\\.html" }
  ];

  for (const scenario of paths) {
    activeScenario = scenario.name;
    await test.step(`${scenario.name} (${repetitions} repeats)`, async () => {
      for (let index = 0; index < repetitions; index++) {
        await open(scenario.start);
        await clickNav(scenario.to, scenario.target);
      }
    });
  }

  await test.step(`Explore → Property Details (${repetitions} repeats)`, async () => {
    activeScenario = "Explore → Property Details";
    for (let index = 0; index < repetitions; index++) {
      await open("/pages/explore.html");
      await page.locator(".property-card").first().click();
      await expect(page).toHaveURL(/pages\/property-details\.html\?id=/);
      await expect(page.locator("header.site-header")).toBeVisible();
      await expect(page.locator("main")).toBeVisible();
      await waitForAnimationsToSettle();
      await recordDestinationTransition(activeScenario);
    }
  });

  await test.step(`Back and Forward (${repetitions} cycles)`, async () => {
    activeScenario = "Back and Forward";
    for (let index = 0; index < repetitions; index++) {
      await open("/pages/about.html");
      await clickNav("Explore", "pages/explore\\.html");
      await page.goBack();
      await expect(page).toHaveURL(/pages\/about\.html$/);
      await expect(page.locator("header.site-header")).toBeVisible();
      await waitForAnimationsToSettle();
      await recordDestinationTransition("Back");
      await page.goForward();
      await expect(page).toHaveURL(/pages\/explore\.html$/);
      await expect(page.locator("header.site-header")).toBeVisible();
      await waitForAnimationsToSettle();
      await recordDestinationTransition("Forward");
    }
  });

  await test.step("Rapid consecutive navigation clicks", async () => {
    activeScenario = "Rapid consecutive navigation clicks";
    await open("/pages/about.html");
    await page.locator(".primary-navigation a", { hasText: "Explore" }).click({ noWaitAfter: true });
    await page.locator(".primary-navigation a", { hasText: "About" }).click({ noWaitAfter: true }).catch(() => {});
    await expect(page.locator("header.site-header")).toBeVisible();
    await expect(page.locator("main")).toBeVisible();
  });

  const artifactDirectory = test.info().outputPath("transition-diagnostics");
  await fs.mkdir(artifactDirectory, { recursive: true });
  const report = {
    repetitionsPerPath: repetitions,
    viewTransitionEvents: transitionEvents,
    navigationTimings,
    clickTimings,
    consoleErrors,
    pageErrors,
    failedRequests
  };
  await fs.writeFile(path.join(artifactDirectory, "report.json"), JSON.stringify(report, null, 2));
  const transitionCounts = transitionEvents.reduce((counts, record) => ({ ...counts, [record.state ?? record.event]: (counts[record.state ?? record.event] ?? 0) + 1 }), {});
  console.log("Transition diagnostic summary:", JSON.stringify({
    repetitionsPerPath: repetitions,
    transitionCounts,
    navigationCount: navigationTimings.length,
    clickTimings,
    consoleErrors,
    pageErrors,
    failedRequests
  }));

  if (pageErrors.length > 0) {
    await page.screenshot({ path: path.join(artifactDirectory, "page-error.png"), fullPage: true });
  }
  expect(pageErrors).toEqual([]);
});
