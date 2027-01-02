import test from "node:test";
import assert from "node:assert/strict";
import { normalizeTheme, themeIsLight } from "./theme.js";
test("system follows dark and light preferences and manual choices override them", () => {
  assert.equal(normalizeTheme(null), "system");
  assert.equal(normalizeTheme("invalid"), "system");
  assert.equal(themeIsLight("system", true), false);
  assert.equal(themeIsLight("system", false), true);
  assert.equal(themeIsLight("dark", false), false);
  assert.equal(themeIsLight("light", true), true);
});

import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const bootScript = readFileSync(new URL("./public/theme-init.js", import.meta.url), "utf8");
test("pre-render boot theme agrees with application theme and has a bounded fallback", () => {
  for (const stored of [null, "system", "light", "dark", "invalid"]) {
    for (const systemDark of [false, true]) {
      const dataset = {};
      let watchdog;
      const favicon = {};
      runInNewContext(bootScript, {
        document: { documentElement: { dataset }, getElementById: () => favicon },
        localStorage: { getItem: () => stored },
        matchMedia: () => ({ matches: systemDark }),
        performance: { now: () => 12 },
        setTimeout: (fn, ms) => { watchdog = fn; assert.equal(ms, 8000); },
      });
      assert.equal(dataset.theme, themeIsLight(normalizeTheme(stored), systemDark) ? "light" : "dark");
      assert.equal(favicon.href, "./icon-" + dataset.theme + ".svg");
      assert.equal(dataset.loading, "true");
      watchdog();
      assert.equal(dataset.loading, undefined);
    }
  }
});
