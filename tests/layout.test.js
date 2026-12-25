import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, access } from "node:fs/promises";
import { extname, resolve } from "node:path";
import { chromium } from "playwright";
import { gunzipSync } from "node:zlib";

test("Quran, page boundaries and commentary are present", async () => {
  const data = async (name) =>
    JSON.parse(
      gunzipSync(await readFile("dist/assets/texts/" + name + ".bin")),
    );
  const chapters = await data("quran");
  assert.equal(chapters.length, 114);
  assert.equal(
    chapters.reduce((sum, c) => sum + c.verses.length, 0),
    6236,
  );
  const pages = await data("madina");
  assert.equal(pages.length, 604);
  assert.equal(pages.at(-1).end, 6236);
  await data("muyassar");
  await data("opening");
});

function audit() {
  const issues = new Set();
  const dialog = document.querySelector("dialog[open]");
  const root = dialog || document.documentElement;
  if (root.scrollWidth > root.clientWidth + 1)
    issues.add("overflow " + (root.scrollWidth - root.clientWidth));
  const controls = [
    ...root.querySelectorAll(
      "button,a[href],input,textarea,select,summary,[role=button]",
    ),
  ].filter(
    (el) =>
      el.offsetWidth &&
      el.offsetHeight &&
      el.checkVisibility() &&
      !el.closest("[inert]"),
  );
  const identify = (e) => e.className || e.parentElement.className || e.tagName;
  for (const el of controls) {
    const rect = el.getBoundingClientRect();
    if (rect.width < 43.9 || rect.height < 43.9)
      issues.add(
        "small " + identify(el) + " " + el.offsetWidth + "x" + el.offsetHeight,
      );
    if (
      !el.closest(".verseTrack,.folioScroll") &&
      (rect.left < -1 || rect.right > innerWidth + 1)
    )
      issues.add("outside " + identify(el));
    if (
      el.scrollWidth > el.clientWidth + 2 &&
      !el.matches("input,textarea,select,.verse,.glyphs")
    )
      issues.add("clipped " + identify(el));
    for (const next of el.parentElement.children) {
      if (next === el || !controls.includes(next)) continue;
      const other = next.getBoundingClientRect();
      if (
        Math.min(rect.right, other.right) - Math.max(rect.left, other.left) >
          1 &&
        Math.min(rect.bottom, other.bottom) - Math.max(rect.top, other.top) > 1
      )
        issues.add("overlap " + identify(el) + " " + identify(next));
    }
  }
  return [...issues];
}
test("guest pages and dialogs under the GitHub Pages prefix", async (t) => {
  const issues = [];
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, "http://localhost").pathname;
    const file = resolve(
      "dist",
      path === "/Rifqa/" ? "index.html" : path.slice(7),
    );
    try {
      if (
        !path.startsWith("/Rifqa/") ||
        !file.startsWith(resolve("dist") + "/")
      )
        throw Error();
      const data = await readFile(file);
      res.setHeader(
        "Content-Type",
        {
          ".js": "text/javascript",
          ".css": "text/css",
          ".html": "text/html",
          ".svg": "image/svg+xml",
        }[extname(file)] || "application/octet-stream",
      );
      res.end(data);
    } catch {
      issues.push("missing " + path);
      res.writeHead(404).end();
    }
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  t.after(() => server.close());
  const base = "http://127.0.0.1:" + server.address().port + "/Rifqa/";
  const executablePath =
    process.env.CHROMIUM_PATH ||
    (await access("/usr/bin/chromium").then(
      () => "/usr/bin/chromium",
      () => undefined,
    ));
  const browser = await chromium.launch({ executablePath });
  t.after(() => browser.close());
  const page = await browser.newPage({
    hasTouch: true,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(3000);
  page.on("pageerror", (e) => {
    console.error(e);
    issues.push(e.message);
  });
  await page.route("**/*", (route) =>
    route.request().url().startsWith(base) ? route.continue() : route.abort(),
  );
  // Use local examples for server-backed cards. Never write to the live site.
  await page.route("**/rpc/rifqa_library", (route) =>
    route.fulfill({
      json: {
        editor: false,
        items: [
          {
            video: "abcdefghijk",
            topic: 1,
            title: "فضل تلاوة القرآن الكريم وأثر المداومة على الورد اليومي",
          },
        ],
      },
    }),
  );
  await page.route("**/rpc/rifqa_api", (route) =>
    route.request().postDataJSON()?.route !== "feed"
      ? route.abort()
      : route.fulfill({
          json: {
            notices: [],
            posts: [
              {
                id: 3,
                name: "رفيق",
                body: "أتممت ورد اليوم والحمد لله",
                owner: 4,
                created: Date.now(),
                replies: [],
                hearts: 2,
              },
            ],
          },
        }),
  );
  await page.goto(base);
  await page.waitForSelector(".quick");
  const check = async (name) => {
    await page.evaluate(() =>
      document.fonts.ready.then(
        () =>
          new Promise((done) =>
            requestAnimationFrame(() => requestAnimationFrame(() => done())),
          ),
      ),
    );
    for (const issue of await page.evaluate(audit))
      issues.push(name + " " + issue);
  };
  for (const width of [
    320, 360, 390, 430, 480, 600, 720, 768, 900, 1024, 1280, 1440,
  ]) {
    await page.setViewportSize({ width, height: width < 400 ? 640 : 850 });
    for (const route of [
      "home",
      "plan",
      "content",
      "community",
      "community/groups",
      "community/challenges",
      "session",
      "quran",
      "read/1/1",
    ]) {
      await page.evaluate((hash) => (location.hash = hash), route);
      await page.waitForSelector(
        {
          home: ".quick",
          plan: ".mastery",
          content: ".cover",
          community: ".hub .message",
          "community/groups": ".groupGuest",
          "community/challenges": ".quizCard",
          session: ".session",
          quran: ".library",
          "read/1/1": ".plainVerse",
        }[route],
      );
      await check(width + " " + route);
      if (![320, 390, 768, 1280].includes(width)) continue;
      const dialogs = {
        home: [
          ".openMenu",
          ".account",
          ".voiceChoice",
          ".repeat",
          ".voiceEntry",
          ".chip",
          ".verse[role=button]",
          "[title=الإشعارات]",
        ],
        quran: [".pageJump", ".coverTools button:last-child"],
        plan: [".mastery .link", ".progress .link"],
        session: [".readerHead .tools .icon"],
        content: [".cover"],
        "read/1/1": [
          ".clipButton",
          ".studyTools",
          ".location",
          ".openMenu",
          ".readerExtras button:nth-child(2)",
        ],
      };
      for (const selector of dialogs[route] || []) {
        const target = page.locator(selector).first();
        assert.ok(await target.isVisible(), route + " " + selector);
        if (process.env.DEBUG_LAYOUT) console.log(width, route, selector);
        await target.click();
        await page.locator("dialog[open]").first().waitFor();
        await check(width + " " + route + " " + selector);
        await page.keyboard.press("Escape");
        await page.locator("dialog[open]").first().waitFor({ state: "hidden" });
      }
    }
  }
  await page.evaluate(() => (location.hash = "quran"));
  await page.getByRole("searchbox").fill("١١٤");
  await page.waitForSelector(".searchCount:not(:empty)");
  assert.equal(await page.locator(".grid button").count(), 1);
  assert.match(await page.locator(".grid button").innerText(), /الناس/);
  await page.locator("header .account").click();
  await page.locator("input[type=email]").fill("incomplete");
  await page.waitForSelector("input[aria-invalid=true]");
  await page.locator("input[type=email]").fill("test@example.com");
  assert.equal(await page.locator("input[aria-invalid=true]").count(), 0);
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 320, height: 640 });
  await page.locator('nav a[href="#home"]').tap();
  await page.waitForSelector(".home .player");
  assert.equal(
    await page.locator("nav a[aria-current=page]").getAttribute("href"),
    "#home",
  );
  await page.locator(".voiceChoice").tap();
  assert.equal(await page.locator(".voiceOption").count(), 18);
  await page.locator(".heartVoice").first().tap();
  assert.equal(
    await page.locator(".heartVoice").first().getAttribute("aria-pressed"),
    "true",
  );
  await page.locator("[data-reader=husary]").tap();
  await page.waitForSelector('.voiceChoice img[src$="husary.png"]');
  await page.locator(".repeat").tap();
  await page.locator('.rateChoice [data-value="1.5"]').tap();
  assert.equal(
    await page
      .locator('.rateChoice [data-value="1.5"]')
      .getAttribute("aria-pressed"),
    "true",
  );
  await page.keyboard.press("Escape");
  await page.reload();
  await page.waitForSelector('.voiceChoice img[src$="husary.png"]');
  await page.locator(".repeat").tap();
  await page.waitForSelector(
    '.rateChoice [data-value="1.5"][aria-pressed=true]',
  );
  await page.keyboard.press("Escape");
  await page.locator('nav a[href="#quran"]').tap();
  await page.waitForSelector(".library");
  assert.equal(await page.locator(".enterView").count(), 0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await page.waitForSelector(".library .grid button");
  await page.evaluate(() =>
    window.scrollTo({ top: 1150, behavior: "instant" }),
  );
  await page.waitForSelector(".grid .enterView");
  assert.deepEqual(issues, []);
});
