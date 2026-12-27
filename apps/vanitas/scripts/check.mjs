// Uses the page the way a reader does and says what did not work. Needs a running preview.
//   node scripts/check.mjs [address] [--shots <folder>]
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const address = process.argv[2]?.startsWith("http") ? process.argv[2] : "http://localhost:3216/vanitas/";
const shots = process.argv.includes("--shots") ? process.argv[process.argv.indexOf("--shots") + 1] : "";
if (shots) mkdirSync(shots, { recursive: true });
const flags = ["--use-angle=metal", "--enable-gpu"];
const browser = await chromium.launch({ args: flags });
let bad = 0;
const say = (name, ok, more = "") => {
  if (!ok) bad++;
  console.log(ok ? "ok  " : "FAIL", name, more);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function open(options = {}, path = "", from = browser, quiet = false) {
  const context = await from.newContext({ viewport: { width: 1440, height: 900 }, ...options });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  page.on(
    "console",
    (m) =>
      ["error", "warning"].includes(m.type()) &&
      !quiet &&
      say(`console: ${m.text()}`, false, m.location().url),
  );
  page.on("pageerror", (e) => say(`page error: ${e.message}`, false));
  await page.goto(address + path);
  await page.waitForFunction(() => !("loading" in document.documentElement.dataset), null, {
    timeout: 12000,
  });
  await page.waitForTimeout(500);
  page.shot = (name) =>
    shots ? page.screenshot({ path: `${shots}/${name}.jpg`, type: "jpeg", quality: 82 }) : null;
  page.y = () => page.evaluate(() => Math.round(scrollY));
  page.top = (id) =>
    page.evaluate((i) => Math.round(document.getElementById(i).getBoundingClientRect().top), id);
  return page;
}

await Promise.all([
  (async () => {
    const page = await open();
    await wait(2200);
    await page.locator("[data-row=watch] a").click();
    await wait(650);
    await page.shot("jump-1");
    await wait(450);
    await page.shot("jump-2");
    await wait(1500);
    say("the index takes you to a chapter", Math.abs(await page.top("watch")) < 4, await page.top("watch"));
    say("and marks it", (await page.locator("[data-row][data-active]").getAttribute("data-row")) === "watch");
    say(
      "the content is back after the jump",
      await page.evaluate(() => !document.querySelector("[data-content]").hasAttribute("data-away")),
    );
    await page.locator("[data-row=skull] a").click();
    await wait(2600);
    const spot = await page.locator("[data-hotspot]").boundingBox();
    say("the headphones can be found", spot && spot.width > 200, JSON.stringify(spot));
    await page.mouse.move(spot.x + spot.width / 2, spot.y + 30);
    await wait(500);
    await page.shot("headphones");
    await page.locator("[data-hotspot]").click();
    await wait(500);
    await page.shot("pen-1");
    await wait(1100);
    await page.shot("pen-2");
    say("a card says what is on", await page.locator(".playing").isVisible());
    await page.keyboard.press("Escape");
    await wait(900);
    say(
      "Escape gives the page back",
      !(await page.locator(".playing").isVisible()) &&
        (await page.evaluate(() => !document.querySelector(".edition").hasAttribute("data-pen"))),
    );
    say("and the focus", await page.evaluate(() => document.activeElement?.matches("[data-hotspot]")));
    await page.mouse.wheel(0, 400);
    const before = await page.y();
    await wait(600);
    say("the scroll is free again", (await page.y()) > before);
  })(),
  (async () => {
    const page = await open();
    await page.getByRole("button", { name: "Editions" }).click();
    say("past editions open", await page.locator("#past").isVisible());
    await page.shot("editions");
    await page.keyboard.press("Escape");
    say("and close with Escape", !(await page.locator("#past").isVisible()));
    await page.getByRole("button", { name: "Search" }).click();
    await page.keyboard.type("snail");
    await wait(200);
    await page.shot("search");
    say("the search finds the snail", (await page.getByRole("option").count()) > 0);
    await page.keyboard.press("Enter");
    await wait(2600);
    say(
      "Enter goes to it",
      await page.locator('[data-update="Hidden snail"]').isVisible(),
      await page
        .locator('[data-update="Hidden snail"]')
        .evaluate((e) => Math.round(e.getBoundingClientRect().top)),
    );
    await page.shot("found");
    const go = async (selector) => {
      await page
        .locator(selector)
        .first()
        .evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 300));
      await wait(900);
    };
    await go("#wax");
    await page.locator("#wax").focus();
    const was = await page.locator(".burn-time output").innerText();
    await page.keyboard.press("ArrowRight");
    say("the slider moves the evening", was !== (await page.locator(".burn-time output").innerText()));
    await go(".ways");
    await page.locator(".ways button", { hasText: "wait" }).hover();
    await wait(400);
    say("a way out has its notes", /oldest/.test(await page.locator(".way").innerText()));
    await page.shot("ways");
    await go(".film");
    await page.locator(".film").click();
    await wait(900);
    say("the film plays", await page.locator(".cinema video").evaluate((v) => v.currentTime > 0.1));
    await page.shot("film");
    await page.keyboard.press("Escape");
    await wait(200);
    say("and stops", await page.locator(".cinema video").evaluate((v) => v.paused));
    await go(".half-switch");
    await page.locator(".half-switch").getByRole("button", { name: "Half empty" }).click();
    await wait(900);
    say("half empty is shown", /Empty leads/.test(await page.locator(".half-line").innerText()));
    await page.shot("half");
    await go(".closing");
    await page.getByRole("button", { name: "Tell me when it moves" }).click();
    say("the ending answers", /Noted/.test(await page.locator(".closing").innerText()));
    await page.getByRole("button", { name: "Hold still" }).click();
    await wait(800);
    say("hold still removes the canvas", (await page.locator("canvas:not([data-works-view])").count()) === 0);
    say("and shows photographs", await page.locator("#skull .wall img").first().isVisible());
    await page.getByRole("button", { name: "Let it move" }).click();
    await wait(1600);
    say("and it can move again", (await page.locator(".easel canvas").count()) === 1);
  })(),
  (async () => {
    // By keyboard alone.
    const page = await open();
    const seen = [];
    for (let i = 0; i < 16; i++) {
      await page.keyboard.press("Tab");
      seen.push(
        await page.evaluate(
          () =>
            (
              document.activeElement?.innerText ||
              document.activeElement?.ariaLabel ||
              document.activeElement?.tagName ||
              ""
            )
              .trim()
              .split("\n")[0],
        ),
      );
    }
    say(
      "Tab goes through the bar and the index",
      seen.includes("Search") && seen.includes("Skull"),
      seen.join(" | "),
    );
    const phone = await open({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
    });
    await phone.locator(".burger").tap();
    await wait(400);
    await phone.shot("menu");
    await phone.locator(".menu a", { hasText: "Flowers" }).tap();
    await wait(2800);
    say(
      "the phone's menu takes you to a chapter",
      Math.abs(await phone.top("flowers")) < 4 && !(await phone.locator(".menu").count()),
    );
    say("nothing sticks out on a phone", await phone.evaluate(() => innerWidth <= 390));
  })(),
  (async () => {
    const calm = await open({ reducedMotion: "reduce" });
    say("reduced motion: no canvas", (await calm.locator("canvas:not([data-works-view])").count()) === 0);
    await calm.shot("still-top");
    const h = await calm.evaluate(() => document.documentElement.scrollHeight);
    for (const [i, part] of [0.04, 0.09, 0.3, 0.52, 0.6, 0.93, 1].entries()) {
      await calm.evaluate((y) => window.scrollTo(0, y), (h - 900) * part);
      await wait(450);
      await calm.shot(`still-${i}`);
    }
    await calm.evaluate(() => window.scrollTo(0, 0));
    await calm.locator("[data-row=glass] a").click();
    await wait(300);
    say("reduced motion: the index still works", Math.abs(await calm.top("glass")) < 4);
    const none = await chromium.launch({ args: ["--disable-gpu", "--disable-3d-apis"] });
    const flat = await open({}, "", none, true);
    say(
      "no WebGL: photographs",
      (await flat.evaluate(() => document.documentElement.dataset.motion)) === "off" &&
        (await flat.locator("#top .wall img").isVisible()),
    );
    await none.close();
    const lost = await open({}, "nowhere/", browser, true);
    say("a wrong address says so", /never painted/.test(await lost.locator("main").innerText()));
    await lost.shot("404");
  })(),
]);
await browser.close();
console.log(bad ? `${bad} failed` : "all well");
process.exit(bad ? 1 : 0);
