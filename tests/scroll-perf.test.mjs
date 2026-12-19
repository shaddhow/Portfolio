import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = path.resolve(import.meta.dirname, "..");
const css = fs.readFileSync(path.join(ROOT, "styles.css"), "utf8");
const js = fs.readFileSync(path.join(ROOT, "app.js"), "utf8");
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");

function makeElement(id = "", extra = {}) {
  const listeners = new Map();
  const attrs = new Map();
  const classes = new Set();
  const styleProps = new Map();
  const style = new Proxy({}, {
    set(_, k, v) { styleProps.set(k, v); return true; },
    get(_, k) {
      if (k === "setProperty") return (p, v) => styleProps.set(p, v);
      return styleProps.get(k) ?? "";
    }
  });
  return {
    id,
    dataset: extra.dataset || {},
    style,
    _styleProps: styleProps,
    _listeners: listeners,
    hidden: false,
    textContent: "",
    innerHTML: "",
    value: "",
    children: [],
    classList: {
      add: c => classes.add(c),
      remove: c => classes.delete(c),
      contains: c => classes.has(c)
    },
    setAttribute: (k, v) => attrs.set(k, String(v)),
    getAttribute: k => attrs.get(k) ?? null,
    addEventListener(type, fn, opts) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push({ fn, opts });
    },
    dispatch(type, evt = {}) {
      for (const { fn } of listeners.get(type) || []) fn(evt);
    },
    querySelector: () => makeElement(),
    querySelectorAll: () => [],
    closest: () => null,
    focus: () => {},
    getBoundingClientRect: extra.getBoundingClientRect || (() => ({ left: 100, top: 100, width: 200, height: 200 })),
    ...extra
  };
}

function runApp({ reducedMotion = false, hover = true, scrollHeight = 2000, innerHeight = 1000 } = {}) {
  const ids = new Map();
  const getEl = id => {
    if (!ids.has(id)) ids.set(id, makeElement(id));
    return ids.get(id);
  };
  let rectCalls = 0;
  const tiltCard = makeElement("tiltCard", {
    getBoundingClientRect() {
      rectCalls++;
      return { left: 100, top: 200, width: 200, height: 100 };
    }
  });

  const winListeners = new Map();
  let rafId = 0;
  const rafQueue = new Map();
  const rootStyleProps = new Map();
  const docEl = {
    dataset: {},
    scrollTop: 0,
    scrollHeight,
    style: { setProperty: (k, v) => rootStyleProps.set(k, v) }
  };

  const sandbox = {
    console,
    Math,
    Date,
    Intl,
    WeakMap,
    Promise,
    innerHeight,
    localStorage: { _m: new Map(), getItem(k) { return this._m.get(k) ?? null; }, setItem(k, v) { this._m.set(k, String(v)); } },
    navigator: {},
    location: { hash: "" },
    window: { open: () => {} },
    Image: class {},
    IntersectionObserver: class { observe() {} unobserve() {} },
    fetch: () => new Promise(() => {}),
    setInterval: () => 1,
    clearInterval: () => {},
    setTimeout: () => 1,
    clearTimeout: () => {},
    matchMedia: q => ({ matches: q.includes("reduced-motion") ? reducedMotion : hover }),
    requestAnimationFrame: cb => { const id = ++rafId; rafQueue.set(id, cb); return id; },
    cancelAnimationFrame: id => { rafQueue.delete(id); },
    addEventListener(type, fn, opts) {
      if (!winListeners.has(type)) winListeners.set(type, []);
      winListeners.get(type).push({ fn, opts });
    },
    document: {
      documentElement: docEl,
      body: makeElement("body"),
      activeElement: null,
      getElementById: getEl,
      createElement: () => makeElement(),
      querySelector: s => {
        if (s === "#hl" || s === "#hr" || s === "#hc") return makeElement(s);
        if (s === ".filters") return null;
        return makeElement(s);
      },
      querySelectorAll: s => {
        if (s === "#hc .gl img") return [makeElement("img1"), makeElement("img2")];
        if (s === "article.wip, .bento .card") return [tiltCard];
        return [];
      }
    }
  };

  vm.runInNewContext(js, sandbox);
  const fireWin = (type, evt = {}) => {
    for (const { fn } of winListeners.get(type) || []) fn(evt);
  };
  const flushRaf = () => {
    const entries = [...rafQueue.entries()];
    rafQueue.clear();
    for (const [, cb] of entries) cb();
  };

  return {
    getEl,
    docEl,
    rootStyleProps,
    tiltCard,
    getRectCalls: () => rectCalls,
    winListeners,
    rafQueue,
    fireWin,
    flushRaf
  };
}

test("CSS removes heavy blur & non-composited scroll blockers", () => {
  assert.doesNotMatch(css, /\.card\s*\{[^}]*backdrop-filter/s, ".card must not use backdrop-filter");
  assert.doesNotMatch(css, /filter:\s*blur\((90|100|56)px\)/, "aurora/card pseudo-elements must not use large filter: blur");
  assert.doesNotMatch(css, /html\s*\{[^}]*overflow-x:\s*hidden/s, "html must not set overflow-x: hidden");
  assert.match(css, /body\s*\{[^}]*overflow-x:\s*clip/s, "body should use overflow-x: clip");
  assert.match(css, /#prog\s*\{[^}]*transform:\s*scaleX\(0\)/s, "#prog should use transform: scaleX(0)");
  assert.match(css, /@keyframes\s+sweep\s*\{[^}]*translateX\(-100%\)/, "@keyframes sweep must animate transform");
  assert.doesNotMatch(css, /@keyframes\s+ping\s*\{[^}]*box-shadow/, "@keyframes ping must not animate box-shadow");

  // Balanced braces check
  const opens = (css.match(/\{/g) || []).length;
  const closes = (css.match(/\}/g) || []).length;
  assert.equal(opens, closes, "styles.css braces must be balanced");
});

test("HTML bumps cache-busting query versions", () => {
  assert.match(html, /styles\.css\?v=7/);
  assert.match(html, /app\.js\?v=10/);
});

test("scroll progress uses rAF-throttled scaleX and clamps edge values", () => {
  const ctx = runApp({ scrollHeight: 2000, innerHeight: 1000 });
  const prog = ctx.getEl("prog");

  // Multiple scroll events before rAF should coalesce into a single rAF callback
  ctx.docEl.scrollTop = 250;
  ctx.fireWin("scroll");
  ctx.docEl.scrollTop = 500;
  ctx.fireWin("scroll");
  assert.equal(ctx.rafQueue.size, 1);

  ctx.flushRaf();
  assert.equal(prog._styleProps.get("transform"), "scaleX(0.5)");
  assert.equal(prog._styleProps.has("width"), false);

  // Overscroll > 1 clamps to 1
  ctx.docEl.scrollTop = 5000;
  ctx.fireWin("scroll");
  ctx.flushRaf();
  assert.equal(prog._styleProps.get("transform"), "scaleX(1)");

  // Negative scrollTop (iOS/macOS rubber-band) clamps to 0
  ctx.docEl.scrollTop = -120;
  ctx.fireWin("scroll");
  ctx.flushRaf();
  assert.equal(prog._styleProps.get("transform"), "scaleX(0)");

  // Zero-height / non-scrollable page must not produce NaN/Infinity
  const shortCtx = runApp({ scrollHeight: 800, innerHeight: 1000 });
  shortCtx.docEl.scrollTop = 0;
  shortCtx.fireWin("scroll");
  shortCtx.flushRaf();
  assert.equal(shortCtx.getEl("prog")._styleProps.get("transform"), "scaleX(0)");
});

test("pointer glow uses rAF translate3d without mutating :root custom properties", () => {
  const ctx = runApp({ reducedMotion: false, hover: true });
  const glow = ctx.getEl("glow");

  ctx.fireWin("pointermove", { clientX: 120, clientY: 240 });
  ctx.fireWin("pointermove", { clientX: 300, clientY: 450 });
  assert.equal(ctx.rafQueue.size, 1);
  assert.equal(ctx.rootStyleProps.has("--mx"), false);
  assert.equal(ctx.rootStyleProps.has("--my"), false);

  ctx.flushRaf();
  assert.equal(glow._styleProps.get("transform"), "translate3d(300px,450px,0) translate(-50%,-50%)");
});

test("pointer glow and 3D tilt are skipped when reduced-motion is enabled", () => {
  const ctx = runApp({ reducedMotion: true, hover: true });
  assert.equal((ctx.winListeners.get("pointermove") || []).length, 0);
  assert.equal((ctx.tiltCard._listeners.get("pointermove") || []).length, 0);
});

test("3D tilt caches getBoundingClientRect, invalidates on scroll, and resets on pointerleave", () => {
  const ctx = runApp({ reducedMotion: false, hover: true });
  const card = ctx.tiltCard;

  card.dispatch("pointerenter");
  assert.equal(ctx.getRectCalls(), 1);

  // Repeated pointermove calls must reuse cached rect (no layout thrash)
  card.dispatch("pointermove", { clientX: 200, clientY: 250 });
  card.dispatch("pointermove", { clientX: 250, clientY: 225 });
  assert.equal(ctx.getRectCalls(), 1);

  ctx.flushRaf();
  assert.match(card._styleProps.get("transform"), /^perspective\(900px\) rotateX\(.+deg\) rotateY\(.+deg\)$/);

  // Scroll invalidates cached rect; next pointermove refreshes it once
  ctx.fireWin("scroll");
  ctx.flushRaf();
  card.dispatch("pointermove", { clientX: 150, clientY: 250 });
  assert.equal(ctx.getRectCalls(), 2);

  // pointerleave cancels pending rAF and resets transform
  card.dispatch("pointerleave");
  assert.equal(card._styleProps.get("transform"), "");
});
