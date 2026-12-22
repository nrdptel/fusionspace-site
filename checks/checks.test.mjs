// Tests of the checks themselves: `node --test checks/checks.test.mjs`, in Chrome, or in WebKit
// with CHECK_BROWSER=webkit. Each page in canaries/ is built to fail one way and names it
// (<meta name="expect">); the check must find exactly that kind of problem there, so a detector
// that stops firing, or starts firing on the wrong thing, fails here. A canary built on one
// engine's layout names what the other finds (<meta name="expect-chrome">). The clean canary and
// the site itself must pass.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { browserName, check, launch, report, serve } from "./run.mjs";

const canaries = fileURLToPath(new URL("canaries/", import.meta.url));
const pages = readdirSync(canaries).filter((name) => name.endsWith(".html")).sort();

const expected = (name) => {
  const html = readFileSync(join(canaries, name), "utf8");
  const content = html.match(new RegExp(`<meta name="expect-${browserName()}" content="([^"]*)">`)) ?? html.match(/<meta name="expect" content="([^"]*)">/);
  assert.ok(content, `${name} names what it expects in <meta name="expect">`);
  return new Set(content[1].split(/\s+/).filter(Boolean));
};

test("each canary fails exactly the way it is built to, and the clean one passes", async () => {
  assert.ok(pages.length >= 15, `found ${pages.length} canaries`);
  const server = await serve();
  try {
    // A phone width, where every layout canary fails, in the light theme.
    const problems = await check(server.url, pages.map((name) => `/canaries/${name}`), { widths: [320], themes: ["light"] });
    for (const name of pages) {
      const found = new Set(problems.filter((p) => p.path === `/canaries/${name}`).map((p) => p.kind));
      assert.deepEqual([...found].sort(), [...expected(name)].sort(), `${name}: found ${[...found].join(", ") || "nothing"}`);
    }
  } finally {
    await server.close();
  }
});

test("every detector has a canary", () => {
  const kinds = new Set(pages.flatMap((name) => [...expected(name)]));
  for (const kind of ["page", "box", "edge", "spill", "overlap", "covered", "shape", "pseudo", "font", "console", "claim", "origin", "notice"]) {
    assert.ok(kinds.has(kind), `no canary expects ${kind}`);
  }
});

test("the site passes at a phone, a tablet and a desktop width in every theme", async () => {
  const server = await serve();
  try {
    const problems = await check(server.url, ["/"], { widths: [320, 768, 1440] });
    assert.deepEqual(report(problems), []);
  } finally {
    await server.close();
  }
});

test("a comparative claim is caught in a table cell and a heading, not only a paragraph", async () => {
  const server = await serve();
  try {
    const problems = await check(server.url, ["/canaries/claim-cell.html"], { widths: [1280], themes: ["light"] });
    const where = new Set(problems.filter((p) => p.kind === "claim").map((p) => p.what));
    assert.deepEqual([...where].sort(), ["h2", "td"]);
  } finally {
    await server.close();
  }
});

test("the theme switch sets the theme, keeps it for the next visit, and Auto follows the system again", async () => {
  const server = await serve();
  const browser = await launch();
  try {
    const page = await browser.newPage();
    await page.emulate(1280, 900, "light");
    await page.goto(`${server.url}/`);
    const state = () =>
      page.evaluate(`({ theme: document.documentElement.dataset.theme ?? "auto", pressed: [...document.querySelectorAll("[data-set-theme][aria-pressed=true]")].map((b) => b.dataset.setTheme) })`);
    assert.deepEqual(await state(), { theme: "auto", pressed: ["auto"] });
    await page.evaluate(`document.querySelector('[data-set-theme="dark"]').click()`);
    assert.deepEqual(await state(), { theme: "dark", pressed: ["dark"] });
    await page.goto(`${server.url}/`);
    assert.deepEqual(await state(), { theme: "dark", pressed: ["dark"] });
    await page.evaluate(`document.querySelector('[data-set-theme="auto"]').click()`);
    await page.goto(`${server.url}/`);
    assert.deepEqual(await state(), { theme: "auto", pressed: ["auto"] });
    assert.deepEqual(page.errors, []);
  } finally {
    await browser.close();
    await server.close();
  }
});

test("each sentence of the claims canary is reported on its own", async () => {
  const html = readFileSync(join(canaries, "claim-sentences.html"), "utf8");
  const sentences = [...html.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
  assert.ok(sentences.length >= 20, `found ${sentences.length} sentences`);
  const server = await serve();
  try {
    const problems = await check(server.url, ["/canaries/claim-sentences.html"], { widths: [1280], themes: ["light"] });
    const details = problems.filter((p) => p.kind === "claim").map((p) => p.detail.replace(/\s+/g, " "));
    const read = (s) => s.replace(/\s+/g, "");
    for (const sentence of sentences) {
      assert.ok(details.some((d) => read(d).includes(read(sentence).slice(0, 30))), `not reported: ${sentence}`);
    }
  } finally {
    await server.close();
  }
});

test("the notice script's table was read within the last year", () => {
  // site/notice.js is a copy of theme/awareness.js in nrdptel/fusionspace-eridanus, whose table
  // each row of was read on its organizer's page; a year after the oldest reading the script shows
  // nothing, and this test fails, until a fresh copy comes over (ADR-275 §5 there).
  const script = readFileSync(fileURLToPath(new URL("../site/notice.js", import.meta.url)), "utf8");
  const stale = script.match(/var STALE_AFTER = '(\d{4}-\d{2}-\d{2})';/);
  assert.ok(stale, "site/notice.js names no STALE_AFTER day");
  const today = new Date().toISOString().slice(0, 10);
  assert.ok(today <= stale[1], `site/notice.js went stale after ${stale[1]}: copy theme/awareness.js over again`);
});
