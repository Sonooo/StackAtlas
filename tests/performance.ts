import { launch } from "chrome-launcher";
import lighthouse from "lighthouse";
import { chromium } from "@playwright/test";
import { gzipSync } from "node:zlib";
import { readdirSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { servePortal } from "./site.ts";

const site = await servePortal();
const routes = [
  "/",
  "/r/0.1.0/components/project-roles/",
  "/r/0.1.0/starters/taskflow/",
];
const articles = "apps/portal/dist/r/0.1.0/components/";
const maxJS = Math.max(
  ...readdirSync(articles).map((id) => {
    const html = readFileSync(articles + id + "/index.html", "utf8");
    assert(
      !/<script[^>]+src=/.test(html),
      "Include external scripts in the article budget",
    );
    return gzipSync(
      [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)]
        .map((m) => m[1])
        .join(""),
    ).length;
  }),
);
const percentile = (v: number[], p: number) =>
  v.sort((a, b) => a - b)[Math.ceil(v.length * p) - 1]!;
let pass = maxJS <= 150 * 1024;
console.log({ maxJS });
try {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const base = site.origin + "/r/0.1.0/";
    const search: number[] = [];
    await page.goto(base + "docs/?q=RBAC");
    for (let i = 0; i < 100; i++) {
      const q = ["RBAC", "sessions", "migrations", "pagination", "Express"][
        i % 5
      ];
      const start = performance.now();
      await page.goto(base + "docs/?q=" + q, { waitUntil: "domcontentloaded" });
      await page.locator("#result").textContent();
      search.push(performance.now() - start);
    }
    await page.goto(base + "wizard/");
    const worker: number[] = [];
    for (let i = 0; i <= 20; i++) {
      const started = performance.now();
      await page.locator("#assemble button").first().click();
      await page.locator("#save").waitFor({ state: "visible", timeout: 10000 });
      if (i) worker.push(performance.now() - started);
    }
    const searchP95 = percentile(search, 0.95),
      workerP95 = percentile(worker, 0.95);
    console.log({ browser: browser.version(), searchP95, workerP95 });
    pass = pass && searchP95 <= 200 && workerP95 <= 5000;
  } finally {
    await browser.close();
  }
  for (const route of routes) {
    const lcp: number[] = [],
      cls: number[] = [];
    for (let i = 0; i < 5; i++) {
      const chrome = await launch({
        chromeFlags: [
          "--headless=new",
          "--disable-extensions",
          "--disable-background-networking",
          "--no-first-run",
        ],
      });
      try {
        const report = await lighthouse(site.origin + route, {
          port: chrome.port,
          logLevel: "error",
          onlyCategories: ["performance"],
          formFactor: "mobile",
          throttlingMethod: "simulate",
          throttling: {
            rttMs: 150,
            throughputKbps: 1638.4,
            cpuSlowdownMultiplier: 4,
          },
        });
        assert(report && !report.lhr.runtimeError, "Incomplete Lighthouse run");
        const a = report.lhr.audits;
        const paint = a["largest-contentful-paint"]!.numericValue!,
          shift = a["cumulative-layout-shift"]!.numericValue!;
        assert(Number.isFinite(paint) && Number.isFinite(shift));
        lcp.push(paint);
        cls.push(shift);
      } finally {
        await chrome.kill();
      }
    }
    console.log({ route, lcp, cls });
    pass = pass && percentile(lcp, 0.5) <= 2500 && percentile(cls, 0.5) <= 0.1;
  }
  assert(pass, "Performance threshold exceeded");
} finally {
  site.close();
}
