// Uses the page the way a reader does and says what did not work. Needs a running build.
//   node scripts/check.mjs [address]
import { chromium } from "playwright";

const address = process.argv[2] ?? "http://localhost:3214/wrack/";
const GPU = ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"];
let bad = 0;
const say = (name, ok, more = "") => {
  if (!ok) bad++;
  console.log(ok ? "ok  " : "FAIL", name, more);
};
const [browser, plain] = await Promise.all([
  chromium.launch({ channel: "chromium", args: GPU }),
  chromium.launch({ args: ["--disable-webgl", "--disable-3d-apis"] }),
]);

async function open(name, options, from = browser) {
  const context = await from.newContext(options);
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  page.on("console", (m) => m.type() === "error" && say(`${name}: console`, false, m.text().slice(0, 200)));
  page.on("pageerror", (e) => say(`${name}: page`, false, e.message));
  const since = Date.now();
  await page.goto(address);
  await page.waitForFunction(() => !("loading" in document.documentElement.dataset));
  return { page, took: Date.now() - since };
}
const desk = { viewport: { width: 1440, height: 900 } };
const to = async (page, v) => {
  await page.evaluate((v) => scrollTo(0, v * document.querySelector("[data-sea]").clientHeight), v);
  await page.waitForTimeout(500);
};
const text = (page, part) => page.locator(`[data-${part}]`).textContent();

await Promise.all([
  (async () => {
    const { page, took } = await open("mouse", desk);
    say("content within 3 s", took < 3000, `${took} ms`);
    await page.mouse.move(700, 400);
    await page.mouse.wheel(0, 900);
    await page.waitForTimeout(900);
    say("the wheel lets the sea out", Number(await text(page, "year")) < 2026, await text(page, "year"));
    await to(page, 2.1);
    await page.mouse.move(805, 332);
    await page.mouse.down();
    await page.mouse.move(1200, 332, { steps: 8 });
    await page.mouse.up();
    const chosen = await page.evaluate(() => getSelection().toString());
    say("text can be selected where it is seen", chosen.includes("the water goes out"), chosen);
    await to(page, 13.6);
    await page.mouse.move(600, 380);
    await page.mouse.down();
    await page.mouse.move(1000, 480, { steps: 20 });
    await page.mouse.up();
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(900);
    say(
      "the ending knows what was written",
      /\d\.\d metres/.test(await text(page, "ledger")),
      await text(page, "ledger"),
    );
    await page.locator("[data-sound]").click();
    say("sound on", (await page.locator("[data-sound]").getAttribute("aria-pressed")) === "true");
    await page.waitForTimeout(500);
    await page.setViewportSize({ width: 1100, height: 720 });
    await page.waitForTimeout(700);
    say(
      "still at the end after a resize",
      (await page.evaluate(() => document.documentElement.dataset.turn)) === "end",
    );
    await page.locator("[data-again]").click();
    await page.waitForTimeout(3800);
    say("Or now goes back to high water", (await page.evaluate(() => scrollY)) < 5);
  })(),
  (async () => {
    const { page } = await open("keys", desk);
    await page.keyboard.press("Tab");
    await page.waitForTimeout(700);
    const stops = [];
    for (let n = 0; n < 6; n++) {
      stops.push(
        await page.evaluate(() => {
          if (document.activeElement === document.body) return "(out of the page):true";
          const box = document.activeElement.getBoundingClientRect();
          return [document.activeElement.textContent.trim(), box.top >= 0 && box.bottom <= innerHeight].join(
            ":",
          );
        }),
      );
      await page.keyboard.press("Tab");
      await page.waitForTimeout(700);
    }
    say("Tab does not run ahead of the story", (await page.evaluate(() => scrollY)) < 5);
    say(
      "every stop of Tab is in the window",
      stops.every((s) => s.endsWith("true")),
      stops.join(" | "),
    );
    await to(page, 13.6);
    const stick = page.locator("[data-stick]");
    await stick.focus();
    await page.keyboard.press("Enter");
    const before = await page.evaluate(() => scrollY);
    for (let n = 0; n < 12; n++) await page.keyboard.press(n % 2 ? "ArrowRight" : "ArrowUp");
    say(
      "arrows write and do not scroll",
      (await page.evaluate(() => scrollY)) === before && /[1-9]/.test(await text(page, "said")),
      await text(page, "said"),
    );
    await page.keyboard.press("Escape");
    say("Escape lets go", (await stick.getAttribute("aria-pressed")) === "false");
  })(),
  (async () => {
    const { page } = await open("finger", {
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 2,
    });
    await to(page, 13.6);
    const touch = await page.context().newCDPSession(page);
    const send = (type, x, y) =>
      touch.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
    const start = await page.evaluate(() => scrollY);
    await send("touchStart", 90, 340);
    for (let n = 1; n < 20; n++) await send("touchMove", 90 + n * 9, 340);
    await send("touchEnd");
    say("a finger sideways does not scroll", Math.abs((await page.evaluate(() => scrollY)) - start) < 3);
    await send("touchStart", 200, 420);
    for (let n = 1; n < 14; n++) await send("touchMove", 200, 420 - n * 12);
    await send("touchEnd");
    await page.waitForTimeout(600);
    say("a finger up scrolls", (await page.evaluate(() => scrollY)) > start + 60);
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(900);
    say(
      "and both wrote",
      /\d\.\d metres/.test(await text(page, "ledger")),
      (await text(page, "ledger")).slice(0, 60),
    );
    say(
      "nothing wider than the phone",
      (await page.evaluate(() => document.documentElement.scrollWidth)) === 390,
    );
  })(),
  ...[
    ["reduced motion", { ...desk, reducedMotion: "reduce" }, browser],
    ["no WebGL", desk, plain],
  ].map(async ([name, options, from]) => {
    const { page } = await open(name, options, from);
    const state = await page.evaluate(() => ({
      motion: document.documentElement.dataset.motion,
      canvases: document.querySelectorAll("canvas").length,
      words: document.querySelector("main").innerText.replace(/\s+/g, " "),
    }));
    say(`${name}: the still page`, state.motion === "off" && !state.canvases);
    say(
      `${name}: story and ending`,
      /STAYED\. Twice.*A CHAIR.*YOU LEFT\. THE SEA STAYED\. The tide took the chair/i.test(state.words),
    );
  }),
]);
await Promise.all([browser.close(), plain.close()]);
process.exit(bad ? 1 : 0);
