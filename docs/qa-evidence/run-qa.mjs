import { chromium, webkit, firefox } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = "http://localhost:43123/";
const OUT = path.resolve("docs/qa-evidence/screenshots");
fs.mkdirSync(OUT, { recursive: true });

async function scrollProbe(page, label, startSelector, steps = 60, delta = 120) {
  await page.locator(startSelector).first().scrollIntoViewIfNeeded().catch(() => {});
  await page.waitForTimeout(200);
  let last = await page.evaluate(() => window.scrollY);
  let neg = 0,
    big = 0,
    stalls = 0;
  const samples = [];
  for (let i = 0; i < steps; i++) {
    await page.mouse.wheel(0, delta);
    await page.waitForTimeout(28);
    const y = await page.evaluate(() => window.scrollY);
    const dy = y - last;
    samples.push(dy);
    if (dy < -20) neg++;
    if (Math.abs(dy) > delta * 2.5) big++;
    if (dy === 0 && i > 5 && i < steps - 5) stalls++;
    last = y;
  }
  let jumpDownWhileUp = 0;
  for (let i = 0; i < steps; i++) {
    await page.mouse.wheel(0, -delta);
    await page.waitForTimeout(28);
    const y = await page.evaluate(() => window.scrollY);
    if (y - last > 20) jumpDownWhileUp++;
    last = y;
  }
  return {
    label,
    negDown: neg,
    jumpDownWhileUp,
    bigJumps: big,
    stalls,
    avgDy: samples.reduce((a, b) => a + b, 0) / Math.max(samples.length, 1),
  };
}

async function overflowCheck(page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const body = document.body;
    const sw = Math.max(doc.scrollWidth, body.scrollWidth);
    const cw = Math.max(doc.clientWidth, window.innerWidth);
    const offenders = [];
    for (const el of document.querySelectorAll("body *")) {
      const r = el.getBoundingClientRect();
      if (r.width > cw + 2 && r.right > cw + 2) {
        offenders.push({
          tag: el.tagName.toLowerCase(),
          cls: typeof el.className === "string" ? el.className.slice(0, 80) : "",
          right: Math.round(r.right),
          w: Math.round(r.width),
        });
        if (offenders.length >= 8) break;
      }
    }
    return { scrollWidth: sw, clientWidth: cw, overflow: sw > cw + 1, offenders };
  });
}

async function a11yQuick(page) {
  return page.evaluate(() => {
    const issues = [];
    for (const b of document.querySelectorAll("button")) {
      const name = (b.getAttribute("aria-label") || b.innerText || "").trim();
      if (!name) issues.push({ type: "button-no-name", html: b.outerHTML.slice(0, 120) });
    }
    for (const img of document.querySelectorAll("img")) {
      if (!img.hasAttribute("alt"))
        issues.push({ type: "img-no-alt", src: img.getAttribute("src")?.slice(0, 80) });
    }
    const fixed = [...document.querySelectorAll("*")]
      .filter((el) => getComputedStyle(el).position === "fixed")
      .map((el) => ({
        cls: typeof el.className === "string" ? el.className.slice(0, 100) : el.tagName,
        bottom: getComputedStyle(el).bottom,
        z: getComputedStyle(el).zIndex,
        h: Math.round(el.getBoundingClientRect().height),
        visible: el.getBoundingClientRect().height > 0 && getComputedStyle(el).visibility !== "hidden",
      }));
    return {
      issues: issues.slice(0, 25),
      hasAtlas: !!document.querySelector("#routes"),
      hasDest: !!document.querySelector("#destinations"),
      fixedBars: fixed.filter((f) => f.visible).slice(0, 12),
    };
  });
}

async function capture(page, name) {
  await page.screenshot({ path: path.join(OUT, name), fullPage: false });
}

async function inspectCssMotion(page) {
  return page.evaluate(() => {
    const suspicious = [];
    const sheets = [...document.styleSheets];
    // Inspect computed styles on interactive / animated candidates
    const nodes = [
      ...document.querySelectorAll(
        "#routes *, #destinations *, .s3-how *, button, a, [class*='atlas'], [class*='c2-']",
      ),
    ].slice(0, 400);
    for (const el of nodes) {
      const cs = getComputedStyle(el);
      const t = cs.transitionProperty + " " + cs.transitionDuration + " " + cs.transitionTimingFunction;
      if (/all/.test(cs.transitionProperty) && cs.transitionDuration !== "0s") {
        suspicious.push({
          kind: "transition-all",
          cls: typeof el.className === "string" ? el.className.slice(0, 70) : el.tagName,
          t: t.slice(0, 120),
        });
      }
      if (/ease-in(?!-out)/.test(cs.transitionTimingFunction) && cs.transitionDuration !== "0s") {
        suspicious.push({
          kind: "ease-in",
          cls: typeof el.className === "string" ? el.className.slice(0, 70) : el.tagName,
          t: t.slice(0, 120),
        });
      }
      if (suspicious.length > 40) break;
    }
    // Check reduced motion media queries presence in stylesheets (best-effort)
    let reducedMotionRules = 0;
    try {
      for (const sheet of sheets) {
        let rules;
        try {
          rules = sheet.cssRules;
        } catch {
          continue;
        }
        for (const rule of rules) {
          if (rule.type === CSSRule.MEDIA_RULE && /prefers-reduced-motion/.test(rule.conditionText || ""))
            reducedMotionRules++;
        }
      }
    } catch {}
    return { suspicious: suspicious.slice(0, 25), reducedMotionRules };
  });
}

async function mobileNativeAudit(page) {
  return page.evaluate(() => {
    const html = document.documentElement;
    const viewport = document.querySelector('meta[name="viewport"]')?.content || "";
    const themeColors = [...document.querySelectorAll('meta[name="theme-color"]')].map((m) => ({
      content: m.content,
      media: m.getAttribute("media"),
    }));
    const tap = getComputedStyle(html).webkitTapHighlightColor;
    const overscroll = getComputedStyle(html).overscrollBehavior || getComputedStyle(document.body).overscrollBehavior;
    const inputs = [...document.querySelectorAll("input, textarea, select")].slice(0, 20).map((el) => ({
      tag: el.tagName,
      type: el.getAttribute("type"),
      fs: getComputedStyle(el).fontSize,
    }));
    const buttons = [...document.querySelectorAll("button, a, [role='button']")].slice(0, 30).map((el) => ({
      ta: getComputedStyle(el).touchAction,
      us: getComputedStyle(el).userSelect,
      cls: typeof el.className === "string" ? el.className.slice(0, 50) : "",
    }));
    const hero = document.querySelector("#top, .hero, [data-hero]");
    const heroMinH = hero ? getComputedStyle(hero).minHeight : null;
    // hover styles gated? hard to detect; sample :hover rules count via stylesheets
    let unguardedHoverApprox = 0;
    try {
      for (const sheet of document.styleSheets) {
        let rules;
        try {
          rules = sheet.cssRules;
        } catch {
          continue;
        }
        for (const rule of rules) {
          if (rule.selectorText && /:hover/.test(rule.selectorText) && !/\\@media/.test(rule.cssText)) {
            // direct :hover rule at top level
            unguardedHoverApprox++;
          }
        }
      }
    } catch {}
    // bottom bar safe area
    const bottomFixed = [...document.querySelectorAll("*")].filter((el) => {
      const cs = getComputedStyle(el);
      return cs.position === "fixed" && (cs.bottom === "0px" || parseFloat(cs.bottom) === 0) && el.getBoundingClientRect().height > 20;
    });
    const barPads = bottomFixed.map((el) => ({
      cls: typeof el.className === "string" ? el.className.slice(0, 70) : el.tagName,
      pb: getComputedStyle(el).paddingBottom,
      h: Math.round(el.getBoundingClientRect().height),
    }));
    return { viewport, themeColors, tap, overscroll, inputs, buttonsSample: buttons.slice(0, 12), heroMinH, unguardedHoverApprox, barPads };
  });
}

async function atlasKeyboard(page) {
  const out = { ok: false };
  try {
    await page.locator("#routes").scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    const option = page.locator('#routes [role="option"], #routes [role="listbox"] button, #routes button').first();
    await option.focus({ timeout: 5000 });
    out.before = await page.evaluate(() => document.activeElement?.textContent?.trim()?.slice(0, 80));
    await page.keyboard.press("ArrowDown");
    await page.waitForTimeout(120);
    out.afterArrow = await page.evaluate(() => document.activeElement?.textContent?.trim()?.slice(0, 80));
    await page.keyboard.press("Enter");
    await page.waitForTimeout(200);
    out.selected = await page.evaluate(() => {
      const sel = document.querySelector('#routes [aria-selected="true"], #routes .is-active, #routes [data-active="true"]');
      return sel ? (sel.textContent || "").trim().slice(0, 80) : null;
    });
    out.ok = true;
  } catch (e) {
    out.error = String(e).slice(0, 220);
  }
  return out;
}

async function destInteract(page) {
  const out = {};
  try {
    await page.locator("#destinations").scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    const filters = page.locator("#destinations button, #destinations [role='tab']");
    out.filterCount = await filters.count();
    if (out.filterCount > 1) {
      await filters.nth(Math.min(2, out.filterCount - 1)).click({ timeout: 5000 });
      await page.waitForTimeout(250);
      out.filterOk = true;
    }
    const add = page.getByRole("button", { name: /add|select|include/i }).first();
    if (await add.count()) {
      await add.click({ timeout: 5000 });
      out.addLabel = await add.innerText().catch(() => "");
      out.addOk = true;
    } else {
      await filters.nth(0).click({ timeout: 5000 }).catch(() => {});
      out.addOk = false;
      out.detail = "no add button matched";
    }
    out.tripBar = await page.evaluate(() => {
      const bar = document.querySelector(".c2-bar, [class*='trip'], [data-trip]");
      if (!bar) return null;
      const r = bar.getBoundingClientRect();
      return { h: Math.round(r.height), visible: r.height > 0, text: (bar.textContent || "").trim().slice(0, 100) };
    });
  } catch (e) {
    out.error = String(e).slice(0, 220);
  }
  return out;
}

async function layoutGeometry(page) {
  return page.evaluate(() => {
    const pick = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return {
        h: Math.round(r.height),
        w: Math.round(r.width),
        top: Math.round(r.top + scrollY),
        padT: cs.paddingTop,
        padB: cs.paddingBottom,
        gap: cs.gap,
      };
    };
    // Measure consecutive section gaps
    const ids = ["top", "about", "services", "destinations", "routes"];
    const gaps = [];
    for (let i = 0; i < ids.length - 1; i++) {
      const a = document.getElementById(ids[i]);
      const b = document.getElementById(ids[i + 1]);
      if (!a || !b) continue;
      const ar = a.getBoundingClientRect();
      const br = b.getBoundingClientRect();
      gaps.push({ from: ids[i], to: ids[i + 1], gapPx: Math.round(br.top - ar.bottom) });
    }
    // Destination stage photo aspect
    const stageImg = document.querySelector("#destinations img, #c2-detail img, .c2-stage img");
    let stage = null;
    if (stageImg) {
      const r = stageImg.getBoundingClientRect();
      stage = { w: Math.round(r.width), h: Math.round(r.height), ratio: r.height ? +(r.width / r.height).toFixed(3) : null };
    }
    // Atlas map size
    const map = document.querySelector("#routes svg, #routes .atlas-map, #routes [class*='map']");
    let mapBox = null;
    if (map) {
      const r = map.getBoundingClientRect();
      mapBox = { w: Math.round(r.width), h: Math.round(r.height) };
    }
    return {
      top: pick("#top"),
      about: pick("#about"),
      services: pick("#services"),
      destinations: pick("#destinations"),
      routes: pick("#routes"),
      how: pick(".s3-how"),
      gaps,
      stage,
      mapBox,
    };
  });
}

async function collisionAudit(page) {
  return page.evaluate(() => {
    const fixed = [...document.querySelectorAll("*")].filter((el) => {
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return cs.position === "fixed" && r.height > 24 && r.width > 40 && cs.visibility !== "hidden" && cs.display !== "none";
    });
    const targets = [...document.querySelectorAll("#routes button, #routes a, #destinations button, #destinations a")];
    const hits = [];
    for (const t of targets) {
      const tr = t.getBoundingClientRect();
      if (tr.height < 8 || tr.width < 8) continue;
      if (tr.bottom < 0 || tr.top > innerHeight) continue;
      for (const f of fixed) {
        const fr = f.getBoundingClientRect();
        const overlap = !(tr.right < fr.left || tr.left > fr.right || tr.bottom < fr.top || tr.top > fr.bottom);
        if (overlap) {
          hits.push({
            target: (t.innerText || t.getAttribute("aria-label") || "").trim().slice(0, 40),
            fixed: typeof f.className === "string" ? f.className.slice(0, 70) : f.tagName,
            tBottom: Math.round(tr.bottom),
            fTop: Math.round(fr.top),
            fBottom: Math.round(fr.bottom),
          });
        }
      }
    }
    return hits.slice(0, 15);
  });
}

const report = {
  branch: "v4-cursor-routes",
  base: BASE,
  started: new Date().toISOString(),
  metrics: {},
};

const browser = await chromium.launch({ headless: true });

// Desktop
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const consoleErrors = [];
  page.on("pageerror", (e) => consoleErrors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(m.text());
  });
  await page.goto(BASE, { waitUntil: "networkidle", timeout: 90000 });
  await capture(page, "qa-desktop-hero.png");
  report.metrics.overflows = { d1440: await overflowCheck(page) };
  report.metrics.a11y = { d1440: await a11yQuick(page) };
  report.metrics.layout = { d1440: await layoutGeometry(page) };
  report.metrics.motion = await inspectCssMotion(page);
  report.metrics.mobileNativeCode = await mobileNativeAudit(page);

  for (const [sel, file] of [
    ["#services", "qa-desktop-services.png"],
    [".s3-how", "qa-desktop-services-how.png"],
    ["#destinations", "qa-desktop-destinations.png"],
    ["#routes", "qa-desktop-atlas.png"],
  ]) {
    await page.locator(sel).first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(350);
    await capture(page, file);
  }

  report.metrics.scrolls = {
    dest: await scrollProbe(page, "dest", "#destinations", 70, 140),
    routes: await scrollProbe(page, "routes", "#routes", 50, 140),
  };
  report.metrics.keyboard = await atlasKeyboard(page);
  await capture(page, "qa-desktop-atlas-keyboard.png");
  report.metrics.dest = await destInteract(page);
  await capture(page, "qa-desktop-dest-interact.png");
  report.metrics.consoleErrors = consoleErrors.slice(0, 40);
  await ctx.close();
}

// Mobile 390
{
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true,
  });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: "networkidle", timeout: 90000 });
  await capture(page, "qa-mobile-hero.png");
  report.metrics.overflows.m390 = await overflowCheck(page);
  report.metrics.a11y.m390 = await a11yQuick(page);
  report.metrics.layout.m390 = await layoutGeometry(page);

  await page.locator("#destinations").scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await capture(page, "qa-mobile-destinations.png");
  report.metrics.scrolls.mobileDest = await scrollProbe(page, "m-dest", "#destinations", 55, 100);

  await page.locator("#routes").scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await capture(page, "qa-mobile-atlas.png");
  report.metrics.collisions = { m390Atlas: await collisionAudit(page) };

  // open menu carefully
  const openBtn = page.locator('header button[aria-label*="Open" i], header button[aria-label*="menu" i]:visible, button[aria-expanded="false"]').first();
  try {
    if (await openBtn.isVisible({ timeout: 2000 })) {
      await openBtn.click({ timeout: 5000 });
      await page.waitForTimeout(400);
      await capture(page, "qa-mobile-nav-open.png");
      report.metrics.mobileNav = "opened";
      const closeBtn = page.locator('button[aria-label*="Close" i]:visible').first();
      if (await closeBtn.count()) await closeBtn.click({ timeout: 3000 }).catch(() => {});
    } else {
      report.metrics.mobileNav = "open-not-visible";
    }
  } catch (e) {
    report.metrics.mobileNav = "error:" + String(e).slice(0, 120);
  }

  // chip scroller
  report.metrics.chipScrollers = await page.evaluate(() =>
    [...document.querySelectorAll("#routes *")]
      .filter((el) => {
        const cs = getComputedStyle(el);
        return (cs.overflowX === "auto" || cs.overflowX === "scroll") && el.scrollWidth > el.clientWidth + 10;
      })
      .slice(0, 6)
      .map((el) => ({
        cls: typeof el.className === "string" ? el.className.slice(0, 60) : "",
        sw: el.scrollWidth,
        cw: el.clientWidth,
        touchAction: getComputedStyle(el).touchAction,
      })),
  );

  await ctx.close();
}

// Reduced motion
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: "networkidle", timeout: 90000 });
  await page.locator("#routes").scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  // trigger route change
  const btn = page.locator("#routes button").nth(1);
  if (await btn.count()) await btn.click().catch(() => {});
  await page.waitForTimeout(300);
  report.metrics.reducedMotion = await page.evaluate(() => {
    const paths = [...document.querySelectorAll("#routes path")].slice(0, 8).map((p) => ({
      dash: getComputedStyle(p).strokeDashoffset,
      dur: getComputedStyle(p).transitionDuration,
      tf: getComputedStyle(p).transitionTimingFunction,
    }));
    return paths;
  });
  await capture(page, "qa-desktop-atlas-reduced-motion.png");
  await ctx.close();
}

// Responsive matrix
const widths = [
  [320, 720, "w320"],
  [375, 812, "w375"],
  [390, 844, "w390"],
  [430, 932, "w430"],
  [768, 1024, "w768"],
  [1024, 768, "w1024"],
  [1440, 900, "w1440"],
  [1920, 1080, "w1920"],
];
for (const [w, h, name] of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(400);
  report.metrics.overflows[name] = await overflowCheck(page);
  await page.locator("#destinations").scrollIntoViewIfNeeded().catch(() => {});
  await page.waitForTimeout(200);
  await capture(page, `qa-matrix-dest-${name}.png`);
  await page.locator("#routes").scrollIntoViewIfNeeded().catch(() => {});
  await page.waitForTimeout(200);
  await capture(page, `qa-matrix-atlas-${name}.png`);
  if (w <= 430) {
    report.metrics.collisions = report.metrics.collisions || {};
    report.metrics.collisions[name] = await collisionAudit(page);
  }
  await ctx.close();
}

await browser.close();

// Other browsers
report.metrics.otherBrowsers = {};
for (const [engine, launch] of [
  ["webkit", webkit],
  ["firefox", firefox],
]) {
  try {
    const b = await launch.launch({ headless: true });
    const page = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto(BASE, { waitUntil: "networkidle", timeout: 90000 });
    const scroll = await scrollProbe(page, engine, "#destinations", 35, 120);
    await page.locator("#destinations").scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(OUT, `qa-${engine}-destinations.png`) });
    report.metrics.otherBrowsers[engine] = { ok: true, scroll, errors: errors.slice(0, 10) };
    await b.close();
  } catch (e) {
    report.metrics.otherBrowsers[engine] = { ok: false, error: String(e).slice(0, 220) };
  }
}

report.finished = new Date().toISOString();
fs.writeFileSync("docs/qa-evidence/raw-metrics.json", JSON.stringify(report, null, 2));
const shots = fs.readdirSync(OUT).filter((f) => f.startsWith("qa-"));
console.log(
  JSON.stringify(
    {
      shotCount: shots.length,
      overflows: Object.fromEntries(
        Object.entries(report.metrics.overflows || {}).map(([k, v]) => [
          k,
          { overflow: v.overflow, offenders: v.offenders?.length, sample: v.offenders?.[0]?.cls },
        ]),
      ),
      scrolls: report.metrics.scrolls,
      keyboard: report.metrics.keyboard,
      dest: report.metrics.dest,
      collisions: report.metrics.collisions,
      chipScrollers: report.metrics.chipScrollers,
      mobileNav: report.metrics.mobileNav,
      consoleErrors: report.metrics.consoleErrors,
      a11yIssueCount: report.metrics.a11y?.d1440?.issues?.length,
      a11yIssues: report.metrics.a11y?.d1440?.issues?.slice(0, 8),
      motionSuspicious: report.metrics.motion?.suspicious?.slice(0, 10),
      reducedMotionRules: report.metrics.motion?.reducedMotionRules,
      mobileNative: {
        viewport: report.metrics.mobileNativeCode?.viewport,
        tap: report.metrics.mobileNativeCode?.tap,
        overscroll: report.metrics.mobileNativeCode?.overscroll,
        themeColors: report.metrics.mobileNativeCode?.themeColors,
        heroMinH: report.metrics.mobileNativeCode?.heroMinH,
        barPads: report.metrics.mobileNativeCode?.barPads,
        unguardedHoverApprox: report.metrics.mobileNativeCode?.unguardedHoverApprox,
        inputFs: report.metrics.mobileNativeCode?.inputs,
      },
      layout: report.metrics.layout,
      reducedMotion: report.metrics.reducedMotion,
      otherBrowsers: report.metrics.otherBrowsers,
    },
    null,
    2,
  ),
);
