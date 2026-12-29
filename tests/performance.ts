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
function findTag(html: string, tag: string, from: number): number {
  for (let i = from; i <= html.length - tag.length; i++) {
    if (html.charCodeAt(i) !== 60) continue;
    if (html.slice(i, i + tag.length).toLowerCase() === tag) return i;
  }
  return -1;
}
function extractInlineScripts(html: string): string {
  const parts: string[] = [];
  let pos = 0;
  while (pos < html.length) {
    const start = findTag(html, "<script", pos);
    if (start === -1) break;
    const after = html[start + 7];
    if (after !== ">" && after !== "/" && !/\s/.test(after ?? "")) {
      pos = start + 7;
      continue;
    }
    const openEnd = html.indexOf(">", start + 7);
    if (openEnd === -1) break;
    const attrs = html.slice(start + 7, openEnd);
    assert(
      !/(?:^|[\s/])src\s*=/i.test(attrs),
      "Include external scripts in the article budget",
    );
    let close = findTag(html, "</script", openEnd + 1);
    while (close !== -1) {
      const closeAfter = html[close + 8];
      if (closeAfter === ">" || /\s/.test(closeAfter ?? "")) break;
      close = findTag(html, "</script", close + 8);
    }
    if (close === -1) break;
    const closeEnd = html.indexOf(">", close + 8);
    if (closeEnd === -1) break;
    parts.push(html.slice(openEnd + 1, close));
    pos = closeEnd + 1;
  }
  return parts.join("");
}
const maxJS = Math.max(
  ...readdirSync(articles).map((id) => {
    const html = readFileSync(articles + id + "/index.html", "utf8");
    return gzipSync(extractInlineScripts(html)).length;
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
