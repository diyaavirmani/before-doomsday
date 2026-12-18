// SITE=http://127.0.0.1:8000/ node shorts/intro.cjs
// Simulate the official API's events, independently of network and autoplay policies.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const site = process.env.SITE;
if (!site) throw Error("Set SITE to the origin serving dist/");

async function checkIntro(browser, width, outcome) {
  const page = await browser.newPage({ viewport: { width, height: 844 }, serviceWorkers: "block" });
  const errors = [];
  page.setDefaultTimeout(8000);
  page.on("pageerror", e => errors.push(e.message));
  await page.route("https://www.youtube.com/iframe_api", route => route.fulfill({
    contentType: "application/javascript",
    body: `
      window.YT = {
        PlayerState: { PLAYING: 1, ENDED: 0, PAUSED: 2 },
        Player: class {
          constructor(node, options) {
            window.opts = options;
            node.replaceWith(document.createElement("iframe"));
            options.events.onReady({target: this});
          }
          mute() { window.muted = true; }
          playVideo() { window.startedMuted = window.muted; }
          destroy() { window.destroyed = true; }
        }
      };
      window.onYouTubeIframeAPIReady();
    `,
  }));
  await page.goto(new URL("#home", site).href);
  await page.waitForFunction(() => window.opts);
  const config = await page.evaluate(() => [opts.videoId, opts.playerVars.start, opts.playerVars.end, startedMuted]);
  assert.deepEqual(config, ["X1aFkAkFASk", 94, 103, true]);
  assert(await page.isVisible("#poster"));
  if (outcome === "blocked") {
    await page.evaluate(() => opts.events.onAutoplayBlocked());
  } else {
    await page.evaluate(() => opts.events.onStateChange({data: 1, target: {getCurrentTime: () => 94}}));
    assert(!await page.isVisible("#poster"));
    const area = await page.locator("#introScreen iframe").boundingBox();
    const title = await page.locator(".intro h1").boundingBox();
    const skip = await page.locator("#skipIntro").boundingBox();
    assert(area.width >= 200 && area.height >= 200 && area.x >= -1 && area.x + area.width <= width + 1);
    assert(width <= 700 ? skip.y + skip.height <= title.y : area.x >= title.x + title.width);
    if (outcome === "skip") await page.click("#skipIntro");
    if (outcome === "end") await page.evaluate(() => opts.events.onStateChange({data: 0}));
    if (outcome === "navigate") await page.locator(".card").first().click();
  }
  assert(await page.evaluate(() => window.destroyed && !document.querySelector("#introScreen iframe")));
  assert(await page.isVisible("#poster"));
  assert.equal(await page.locator(".preview:visible").count(), 1);
  await page.reload();
  await page.waitForTimeout(400);
  assert(!await page.evaluate(() => window.opts), "Do not replay on refresh");
  assert.deepEqual(errors, []);
  await page.close();
}

async function checkQuietPlayback(browser) {
  const page = await browser.newPage({ reducedMotion: "reduce", serviceWorkers: "block" });
  await page.goto(new URL("#home", site).href);
  await page.evaluate(() => {
    const create = window.makeChapter;
    window.draws = 0;
    window.makeChapter = (...args) => {
      const render = create(...args);
      return t => { window.draws++; return render(t); };
    };
  });
  await page.click("#start");
  await page.waitForFunction(() => window.draws > 0);
  await page.waitForTimeout(700);
  assert.equal(await page.evaluate(() => window.draws), 1);
  await page.click('[data-film="jump1"]');
  assert.equal(await page.evaluate(() => window.draws), 2);
  assert(!await page.evaluate(() => performance.getEntriesByType("resource").some(e => e.name.includes("youtube"))));
  await page.close();
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    await checkIntro(browser, 1440, "end");
    await checkIntro(browser, 390, "skip");
    await checkIntro(browser, 320, "navigate");
    await checkIntro(browser, 768, "blocked");
    await checkQuietPlayback(browser);
    console.log("Intro event simulations, placement, cleanup, replay prevention and reduced motion passed.");
  } finally {
    await browser.close();
  }
})();
