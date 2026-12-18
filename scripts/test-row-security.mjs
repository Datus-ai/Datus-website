// Run after npm run build:all. All requests, including datus.ai, stay local.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import JSZip from "jszip";
import puppeteer from "puppeteer";

const route = "/tools/row-level-security-test/";
const host = "https://datus.ai";
const browser = await puppeteer.launch({headless: true});
const assetTypes = {
  html: "text/html", css: "text/css", js: "application/javascript",
  svg: "image/svg+xml", png: "image/png", woff2: "font/woff2",
};

async function run(locale, origin, analytics, width, height) {
  const page = await browser.newPage();
  const prefix = locale === "zh" ? "/zh" : "";
  const errors = [];
  await page.setViewport({width, height});
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await page.setRequestInterception(true);
  page.on("pageerror", err => errors.push(err.message));
  page.on("console", msg => { if (msg.type() === "error") errors.push(msg.text()); });
  page.on("request", async req => {
    const url = new URL(req.url());
    if (req.method() !== "GET") {
      errors.push(req.method());
      return req.abort();
    }
    if (url.origin !== origin) {
      return req.respond({status: 200, headers: {"access-control-allow-origin": "*"}, body: "{}"});
    }
    const file = url.pathname.endsWith("/") ? url.pathname + "index.html" : url.pathname;
    const body = await readFile("dist" + file).catch(() => null);
    return req.respond({status: body ? 200 : 404, contentType: assetTypes[path.extname(file).slice(1)], body: body || ""});
  });
  await page.evaluateOnNewDocument(({analytics, dark}) => {
    localStorage.setItem("datus_website_cookie_consent", JSON.stringify({
      necessary: true, analytics, version: "2026-10-15", savedAt: Date.now(),
    }));
    localStorage.setItem("datus-home-theme", dark ? "dark" : "light");
  }, {analytics, dark: width === 1440 || width === 390});
  await page.goto(origin + prefix + route + "?utm_source=sample", {waitUntil: "networkidle0"});
  await page.evaluate(() => {
    window.actions = [];
    window.gtag = (...args) => window.actions.push(args);
    HTMLAnchorElement.prototype.click = function () {
      if (this.download) window.sample = {url: this.href, name: this.download};
    };
  });
  const summary = await page.evaluate(() => ({
    lang: document.documentElement.lang,
    demo: document.querySelector(".rls-actions a").pathname,
    switchTo: document.querySelector("[data-lang-href]:not([aria-current])").href,
    studio: new URL(document.querySelector(".rls-actions a:last-child").href).searchParams.get("utm_content"),
  }));
  assert.deepEqual(summary, {
    lang: prefix ? "zh-CN" : "en-US",
    demo: prefix + "/book-a-demo/",
    switchTo: origin + (prefix ? "" : "/zh") + route + "?utm_source=sample",
    studio: (prefix ? "zh_" : "") + "rls_test_studio",
  });
  const states = await page.evaluate(async () => {
    const results = [];
    const tick = () => new Promise(resolve => requestAnimationFrame(() => resolve()));
    for (const mode of document.querySelectorAll(".rls-modes button")) {
      mode.click();
      await tick();
      for (const cell of document.querySelectorAll(".rls-matrix td button")) {
        cell.click();
        await tick();
        const cards = document.querySelectorAll(".rls-scope");
        results.push({
          active: cell.getAttribute("aria-pressed") === "true",
          mismatch: !!document.querySelector(".rls-heading .rls-warning"),
          expected: cards[0].querySelectorAll(".rls-stores span").length,
          observed: cards[1].querySelectorAll(".rls-stores span").length,
          extra: cards[1].querySelectorAll(".rls-extra").length,
          fits: document.documentElement.scrollWidth <= innerWidth &&
            (innerWidth < 1024 || document.querySelector(".rls-hero").getBoundingClientRect().bottom <= innerHeight),
        });
      }
    }
    return results;
  });
  assert.equal(states.length, 24);
  const expected = [1, 3, 6, 0];
  const mixed = [3, 1, 6, 3, 6, 3, 6, 6, 6, 6, 0, 0];
  states.forEach((state, i) => {
    const wanted = expected[Math.floor(i % 12 / 3)];
    const actual = i < 12 ? mixed[i] : wanted;
    assert.deepEqual(state, {
      active: true, mismatch: wanted !== actual, expected: wanted,
      observed: actual, extra: actual - wanted, fits: true,
    }, locale + " " + width + " state " + i + " " + JSON.stringify(state));
  });
  if (width >= 1024) {
    const heights = await page.evaluate(() => {
      document.querySelectorAll(".faq details").forEach(d => d.open = true);
      return [...document.querySelectorAll("main > section")].map(e => e.offsetHeight);
    });
    assert(heights.every(h => h <= height - 88), heights.join(","));
  }

  await page.click(".rls-files button");
  await page.waitForFunction(() => window.sample, {timeout: 5000});
  const data = await page.evaluate(async () => {
    const bytes = await (await fetch(window.sample.url)).arrayBuffer();
    return {name: window.sample.name, bytes: [...new Uint8Array(bytes)]};
  });
  assert.equal(data.name, "datus-rls-test-" + locale + ".zip");
  const zip = await JSZip.loadAsync(Uint8Array.from(data.bytes));
  const rows = (await zip.file("orders.csv").async("text")).trim().split("\r\n").slice(1);
  assert.equal(rows.length, 125);
  assert.equal(new Set(rows.map(row => row.split(",")[1])).size, 100);
  const checks = (await zip.file("checks.csv").async("text")).trim().split("\r\n").slice(1);
  assert.equal(checks.length, 12);
  for (const [i, check] of checks.entries()) {
    const role = Math.floor(i / 3);
    const cells = check.slice(1, -1).split('","');
    assert.deepEqual(cells.slice(3, 6), [["12","10","2"], ["48","40","8"], ["125","100","25"], ["0","0","0"]][role]);
    assert.deepEqual(cells.slice(8), ["", "", ""]);
  }
  const actions = await page.evaluate(() => window.actions);
  const enabled = analytics && origin === "https://datus.ai";
  assert.equal(actions.length, enabled ? 27 : 0);
  for (const [kind, event, params] of actions) {
    assert.equal(kind, "event");
    assert.equal(event, "rls_example_action");
    assert(["inspect", "scenario", "download_request"].includes(params.action));
    assert.deepEqual(params, {action: params.action, page_path: prefix + route, locale, transport_type: "beacon"});
  }
  assert.deepEqual(errors, []);
  await page.close();
}

try {
  for (const lang of ["en", "zh"]) {
    const prefix = lang === "en" ? "" : "/zh";
    for (const source of ["/security/", "/products/enterprise/", ...(prefix ? [] : ["/blog/row-level-security-ai-analytics/"])]) {
      const html = await readFile("dist" + prefix + source + "index.html","utf8");
      assert(html.includes('href="' + prefix + route + '"'), source);
    }
    await run(lang, host, true, 1366, 768);
    await run(lang, host, false, 1440, 900);
    await run(lang, "http://127.0.0.1:4173", true, 390, 844);
    console.log("PASS", lang, "24 access states × 3 viewports, kit, links and consent.");
  }
} finally {
  await browser.close();
}
