import { test, expect } from "vitest";
import express from "express";
import request from "supertest";
import { z } from "zod";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { build } from "vite";
import tailwind from "@tailwindcss/vite";

// An in-memory compatibility fixture. No TaskFlow API or public listener.
test("validates an Express response and renders its value as escaped text", async () => {
  const app = express();
  app.get("/", (_req, res) => {
    res.json({ name: "<TaskFlow>" });
  });
  const response = await request(app).get("/").expect(200);
  const payload = z.strictObject({ name: z.string() }).parse(response.body);
  expect(
    renderToStaticMarkup(createElement("strong", null, payload.name)),
  ).toBe("<strong>&lt;TaskFlow&gt;</strong>");
});

test("compiles a Tailwind utility through Vite without writing a bundle", async () => {
  const result = await build({
    configFile: false,
    logLevel: "silent",
    plugins: [tailwind()],
    build: { write: false, rollupOptions: { input: "tests/sample.css" } },
  });
  const css = [result]
    .flat()
    .flatMap((bundle) => ("output" in bundle ? bundle.output : []))
    .find((item) => item.type === "asset" && item.fileName.endsWith(".css"));
  expect(css?.type === "asset" && css.source).toContain(".underline");
});
