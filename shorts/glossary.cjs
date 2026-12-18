// Usage: SITE=http://127.0.0.1:8000/ node shorts/glossary.cjs
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const site = process.env.SITE;
if (!site) throw Error("Set SITE to the origin serving dist/");

async function checkGallery(browser, width, columns) {
  const page = await browser.newPage({
    viewport: { width, height: 844 },
    reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.setDefaultTimeout(12000);
  const open = async panel => {
    if (await page.locator("#top .menu").isVisible()) await page.click("#top .menu");
    await page.locator('button[data-panel="' + panel + '"]:visible').first().click();
  };
  await page.goto(new URL("#home", site).href);
  assert(!await page.evaluate(() => performance.getEntriesByType("resource")
    .some(e => e.name.endsWith("/media/asgard.webp"))), "Do not preload glossary artwork");

  const grid = page.locator("#results");
  const layout = () => grid.evaluate(el => getComputedStyle(el).gridTemplateColumns);
  await open("people");
  const characters = await layout();
  assert.equal(characters.split(" ").length, columns);
  await page.click('#results [data-person="0"]');
  await page.click('[data-action="cast"]');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.person), "0");
  await page.keyboard.press("Escape");
  await open("terms");
  assert.equal(await layout(), characters);
  assert(await page.locator("#modal").evaluate(el => el.scrollWidth <= el.clientWidth));

  const search = page.getByRole("searchbox");
  await page.click('[data-filter="Places"]');
  await search.fill("underwater");
  assert.deepEqual(await grid.locator("strong:visible").allTextContents(), ["Talokan"]);
  await grid.locator("button:visible").press("Enter");
  await page.click('[data-action="glossary"]');
  assert.equal(await search.inputValue(), "underwater");
  assert.equal(await page.locator('[data-filter="Places"]').getAttribute("aria-pressed"), "true");
  await search.fill("123-no-match");
  assert(await page.locator("#inside .notice").isVisible());
  await search.clear();
  await page.click('[data-filter="All"]');

  const entries = await page.evaluate(() => terms);
  assert.equal(await grid.locator("button:visible").count(), entries.length);
  for (const [i, [name, caption, , key, chapter, scene, definition, alt]] of entries.entries()) {
    const card = grid.locator('[data-term="' + i + '"]');
    await card.scrollIntoViewIfNeeded();
    const top = await page.locator("#modal").evaluate(el => el.scrollTop);
    const img = card.locator("img");
    assert.equal(await img.getAttribute("src"), "media/" + key + ".webp");
    await img.evaluate(el => el.decode());
    assert(await img.isVisible(), name);
    assert.equal(await card.locator("small").innerText(), caption);
    await card.click();
    assert.equal(await page.locator("#panelTitle").innerText(), name);
    assert.equal(await page.locator(".portrait").getAttribute("alt"), alt);
    assert.equal(await page.locator("#inside .copy").innerText(), definition);
    const jump = chapter * 5 + scene;
    assert.equal(await page.locator("#inside [data-jump]").getAttribute("data-jump"), String(jump));
    await page.click('[data-action="glossary"]');
    assert.equal(await page.evaluate(() => document.activeElement.dataset.term), String(i));
    assert(Math.abs(await page.locator("#modal").evaluate(el => el.scrollTop) - top) < 2, name);
  }
  await page.click('[data-term="5"]');
  await page.click("#inside [data-jump]");
  assert.equal(await page.evaluate(() => document.activeElement.id), "scene-26");
  await page.goto(new URL("#glossary", site).href);
  await page.waitForSelector("#results [data-term]");
  await page.reload();
  await page.waitForSelector("#results [data-term]");
  assert.equal(await page.locator("#panelTitle").innerText(), "Glossary");
  await page.keyboard.press("Escape");
  assert.equal(new URL(page.url()).hash, "");
  assert.deepEqual(errors, []);
  await page.close();
  console.log(width + "px: " + entries.length + " illustrated terms, scene links, filters and navigation passed");
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    await checkGallery(browser, 1440, 3);
    await checkGallery(browser, 390, 2);
  } finally {
    await browser.close();
  }
})();
