// Fallbacks and interactions from docs/motion-spec.md ("Fallbacks and states", "Acceptance" 5):
// no WebGL, motion switched off mid-flight (and toggled 3×), reduced motion from first paint,
// deep link, nav glide, loops ticking and holding on hover. Prints one JSON report.
//
// Usage: node scripts/states.mjs [base=http://localhost:3201/contour/]
import { createRequire } from "node:module";

const { chromium } = createRequire(`${process.cwd()}/`)("playwright");
const base = process.argv[2] ?? "http://localhost:3201/contour/";
const GL = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
const report = {};

// Counts WebGL contexts the page asks for, and records errors.
async function open(browser, options = {}, path = "") {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...options });
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  await page.addInitScript(() => {
    window.__contexts = 0;
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      if (type === "webgl2" || type === "webgl") window.__contexts += 1;
      return original.call(this, type, ...rest);
    };
  });
  await page.goto(base + path, { waitUntil: "load" });
  return { page, errors };
}

const restAt = (page, want) =>
  page
    .waitForFunction(
      (want) => {
        const sheet = document.querySelector(".ridge-sheet");
        const now = sheet.dataset.progress === undefined ? want : Number(sheet.dataset.progress);
        window.__still = Math.abs(now - want) < 0.0015 ? (window.__still ?? performance.now()) : undefined;
        return window.__still !== undefined && performance.now() - window.__still > 400;
      },
      want,
      { polling: 50, timeout: 30000 },
    )
    .catch(() => "timeout");

const ridge = (page) =>
  page.evaluate(() => {
    const gap = document.querySelector(".ridge-gap");
    const sheet = document.querySelector(".ridge-sheet");
    return {
      y: Math.round(scrollY),
      gapHeight: gap.offsetHeight,
      gapTop: Math.round(gap.getBoundingClientRect().top),
      sheetTop: Math.round(sheet.getBoundingClientRect().top),
      flying: sheet.hasAttribute("data-flying"),
      glCanvases: document.querySelectorAll(".ridge-gl").length, // 1 while motion is on, 0 off
      hud: document.querySelector(".ridge-hud-value").textContent,
      root: { ...document.documentElement.dataset },
      lenis: document.documentElement.classList.contains("lenis"),
    };
  });

// 1. No WebGL: the flight returns null, the gap collapses, no errors.
{
  const browser = await chromium.launch({ args: ["--disable-webgl", "--disable-3d-apis"] });
  const { page, errors } = await open(browser);
  await page.waitForFunction(() => !document.documentElement.hasAttribute("data-intro"), null, {
    timeout: 15000,
  });
  await page.waitForTimeout(500);
  report.noWebgl = {
    ...(await ridge(page)),
    viewport: 900,
    contextsRequested: await page.evaluate(() => window.__contexts),
    errors,
  };
  await browser.close();
}

const browser = await chromium.launch({ args: GL });

// 2. Motion off at runtime mid-flight, then on/off 3×: line kept, no duplicates, no leftovers.
{
  const { page, errors } = await open(browser);
  await page.waitForFunction(() => !document.documentElement.hasAttribute("data-intro"), null, {
    timeout: 15000,
  });
  const g = await page.evaluate(() => {
    const gap = document.querySelector(".ridge-gap");
    return {
      top: gap.getBoundingClientRect().top + scrollY,
      gap: gap.offsetHeight,
      sheet: document.querySelector(".ridge-sheet").offsetHeight,
    };
  });
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(g.top + 0.45 * (g.gap - g.sheet)));
  await restAt(page, 0.45);
  const before = await ridge(page);
  await page.click(".nav-switch");
  await page.waitForTimeout(800);
  const off = await ridge(page);
  const toggles = [];
  for (let i = 0; i < 3; i += 1) {
    await page.click(".nav-switch");
    await page.waitForTimeout(700);
    const on = await ridge(page);
    await page.click(".nav-switch");
    await page.waitForTimeout(700);
    toggles.push({
      on: { flying: on.flying, gapHeight: on.gapHeight, glCanvases: on.glCanvases, lenis: on.lenis },
      off: { flying: (await ridge(page)).flying },
    });
  }
  const offAgain = await ridge(page);
  const reloaded = await (async () => {
    await page.reload({ waitUntil: "load" });
    await page.waitForTimeout(800);
    return page.evaluate(() => ({
      motion: document.documentElement.dataset.motion ?? null,
      intro: document.documentElement.dataset.intro ?? null,
      gap: document.querySelector(".ridge-gap").offsetHeight,
    }));
  })();
  report.motionSwitch = {
    before,
    afterOff: off,
    lineKept: off.sheetTop === 0 && off.gapHeight === 900,
    toggles,
    offAgain,
    savedAcrossReload: reloaded,
    contextsRequested: await page.evaluate(() => window.__contexts),
    errors,
  };
  // Restore the default for the next tests in this browser context.
  await page.evaluate(() => localStorage.clear());
  await page.close();
}

// 3. Reduced motion from first paint: no intro attribute, no gap, no Lenis, no WebGL context.
{
  const { page, errors } = await open(browser, { reducedMotion: "reduce" });
  const first = await page.evaluate(() => ({ intro: document.documentElement.dataset.intro ?? null }));
  await page.waitForTimeout(1500);
  const state = await ridge(page);
  const headings = await page.evaluate(
    () => [...document.querySelectorAll("main h2")].filter((h) => h.hasAttribute("data-reveal")).length,
  );
  report.reducedMotion = {
    first,
    ...state,
    revealAttributes: headings,
    contextsRequested: await page.evaluate(() => window.__contexts),
    errors,
  };
  await page.close();
}

// 4. Deep link and nav glide.
{
  const { page, errors } = await open(browser, {}, "#trails");
  await page.waitForTimeout(2500);
  const deep = await page.evaluate(() => ({
    y: Math.round(scrollY),
    trailsTop: Math.round(document.querySelector("#trails").getBoundingClientRect().top),
    intro: document.documentElement.dataset.intro ?? null,
  }));
  await page.goto(base, { waitUntil: "load" });
  await page.waitForFunction(() => !document.documentElement.hasAttribute("data-intro"), null, {
    timeout: 15000,
  });
  await page.click('.nav-links a[href$="#conditions"]');
  await page.waitForTimeout(4000);
  const glide = await page.evaluate(() => ({
    y: Math.round(scrollY),
    conditionsTop: Math.round(document.querySelector("#conditions").getBoundingClientRect().top),
    url: location.pathname + location.hash,
  }));
  report.navigation = { deepLink: deep, glideToConditions: glide, errors };
  await page.close();
}

// 5. Loops: frames change on the shared clock while on screen, and hold on hover.
{
  const { page, errors } = await open(browser);
  await page.waitForFunction(() => !document.documentElement.hasAttribute("data-intro"), null, {
    timeout: 15000,
  });
  await page.evaluate(() => document.querySelector("#conditions").scrollIntoView());
  await page.waitForTimeout(1500);
  const frames = () =>
    page.evaluate(() =>
      [...document.querySelectorAll(".loop")].map(
        (canvas) => canvas.toDataURL().length + ":" + canvas.toDataURL().slice(-40),
      ),
    );
  const a = await frames();
  await page.waitForTimeout(900);
  const b = await frames();
  const box = await page.locator(".loop").first().boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(300);
  const c = await frames();
  await page.waitForTimeout(900);
  const d = await frames();
  report.loops = {
    changedOverTime: a.map((frame, i) => frame !== b[i]),
    heldWhileHovered: [
      c[0] === d[0],
      "others still moving:",
      c.slice(1).map((frame, i) => frame !== d[i + 1]),
    ],
    errors,
  };
  await page.close();
}

await browser.close();
console.log(JSON.stringify(report, null, 2));
