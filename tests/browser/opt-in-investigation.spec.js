import { test, expect } from "@playwright/test";
import { writeFile } from "node:fs/promises";

test.use({ video: "on", trace: "on" });

function defineRouteTests(source, repetitions) {
  for (let iteration = 1; iteration <= repetitions; iteration++) {
    test(`${source} → Explore opt-in comparison #${iteration}`, async ({ page }) => {
      const pageErrors = [];
      page.on("pageerror", (error) => pageErrors.push({ url: page.url(), message: error.message }));
      page.on("console", (message) => {
        if (message.type() === "error") pageErrors.push({ url: page.url(), console: message.text() });
      });

      await page.addInitScript(() => {
        const key = "scalla-opt-in-investigation";
        const getTransitionRules = () => {
          const found = [];
          const visit = (rules) => {
            for (const rule of rules) {
              if (rule.cssText?.toLowerCase().includes("view-transition")) found.push(rule.cssText);
              if (rule.cssRules) visit(rule.cssRules);
            }
          };
          const sheets = [...document.styleSheets].map((sheet) => {
            let rules = [];
            try { visit(sheet.cssRules); } catch (error) { rules = [`CSSOM error: ${error.name}`]; }
            return { href: sheet.href, disabled: sheet.disabled, rules };
          });
          return { sheets, transitionRules: sheets.flatMap((sheet) => sheet.rules) };
        };
        const documentState = () => ({
          readyState: document.readyState,
          transitionName: document.querySelector("main") && getComputedStyle(document.querySelector("main")).viewTransitionName,
          hasDocumentStartViewTransition: typeof document.startViewTransition === "function",
          activeViewTransition: Boolean(document.activeViewTransition),
          stylesheetState: getTransitionRules(),
          resources: performance.getEntriesByType("resource")
            .filter((entry) => /\.(css|js)(\?|$)/i.test(entry.name))
            .map((entry) => ({ name: entry.name, startTime: entry.startTime, responseEnd: entry.responseEnd, transferSize: entry.transferSize })),
          moduleScripts: [...document.querySelectorAll('script[type="module"]')].map((script) => script.src),
          propertyCards: document.querySelectorAll(".property-card").length
        });
        const record = (data) => {
          const events = JSON.parse(sessionStorage.getItem(key) || "[]");
          events.push({ at: performance.now(), url: location.href, ...data });
          sessionStorage.setItem(key, JSON.stringify(events));
        };
        window.__scallaOptIn = { state: "awaiting-pagereveal", longTasks: [] };
        try {
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              window.__scallaOptIn.longTasks.push({
                startTime: entry.startTime,
                duration: entry.duration,
                attribution: [...(entry.attribution ?? [])].map((item) => ({
                  name: item.name,
                  containerType: item.containerType,
                  containerName: item.containerName,
                  containerId: item.containerId,
                  containerSrc: item.containerSrc
                }))
              });
            }
          }).observe({ type: "longtask", buffered: true });
        } catch { /* Long Task API is optional. */ }

        window.addEventListener("pageswap", (event) => {
          const transition = event.viewTransition;
          record({ event: "pageswap", navigationType: event.activation?.navigationType ?? null, hasViewTransition: Boolean(transition), document: documentState() });
          if (transition) {
            Promise.resolve(transition.ready).then(() => record({ event: "outgoing-ready" }), (error) => record({ event: "outgoing-ready-rejected", error: String(error) }));
            Promise.resolve(transition.finished).then(() => record({ event: "outgoing-finished" }), (error) => record({ event: "outgoing-aborted", error: String(error) }));
          }
        });
        window.addEventListener("pagereveal", (event) => {
          const transition = event.viewTransition;
          window.__scallaOptIn.state = transition ? "running" : "skipped";
          window.__scallaOptIn.revealDocument = documentState();
          record({ event: "pagereveal", navigationType: event.activation?.navigationType ?? performance.getEntriesByType("navigation")[0]?.type ?? null, hasViewTransition: Boolean(transition), document: window.__scallaOptIn.revealDocument });
          if (!transition) return;
          Promise.resolve(transition.ready).then(() => record({ event: "incoming-ready" }), (error) => record({ event: "incoming-ready-rejected", error: String(error) }));
          Promise.resolve(transition.updateCallbackDone).then(() => record({ event: "update-callback-done" }), (error) => record({ event: "update-callback-rejected", error: String(error) }));
          Promise.resolve(transition.finished).then(
            () => { window.__scallaOptIn.state = "finished"; record({ event: "incoming-finished" }); },
            (error) => { window.__scallaOptIn.state = "aborted"; record({ event: "incoming-aborted", error: String(error) }); }
          );
        });
        window.addEventListener("load", () => { window.__scallaOptIn.loadDocument = documentState(); });
      });

      await page.goto(`/pages/${source.toLowerCase()}.html`);
      await expect(page.locator("header.site-header")).toBeVisible();
      await page.evaluate(() => sessionStorage.removeItem("scalla-opt-in-investigation"));
      await page.locator(".primary-navigation").getByRole("link", { name: "Explore", exact: true }).click();
      await expect(page).toHaveURL(/pages\/explore\.html$/);
      await expect(page.locator("main")).toBeVisible();
      await page.waitForLoadState("load");
      const result = await page.evaluate(() => ({
        url: location.href,
        state: window.__scallaOptIn,
        events: JSON.parse(sessionStorage.getItem("scalla-opt-in-investigation") || "[]"),
        navigationTiming: performance.getEntriesByType("navigation")[0]?.toJSON()
      }));
      const report = { source, iteration, result, pageErrors };
      await writeFile(test.info().outputPath("opt-in-diagnostics.json"), JSON.stringify(report, null, 2));
      await test.info().attach("opt-in-diagnostics.json", { body: JSON.stringify(report, null, 2), contentType: "application/json" });
      console.log("Opt-in result:", JSON.stringify({ source, iteration, state: result.state.state, incoming: result.events.find((event) => event.event === "pagereveal")?.hasViewTransition, transitionName: result.state.revealDocument?.transitionName, pageErrors }));
    });
  }
}

defineRouteTests("About", 40);
defineRouteTests("Help", 20);
