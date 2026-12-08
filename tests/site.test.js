import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  clamp,
  smoothstep,
  sceneProgress,
  escapeHtml,
  phoneUrl,
  safeWebUrl,
  money,
} from "../src/utils.js";
import { site } from "../src/site.config.js";

test("scroll animation is clamped and reversible", () => {
  assert.equal(sceneProgress(0, 1200, 800), 0);
  assert.equal(sceneProgress(-200, 1200, 800), 0.5);
  assert.equal(sceneProgress(-400, 1200, 800), 1);
  assert.equal(sceneProgress(-900, 1200, 800), 1);
  assert.equal(sceneProgress(-200, 1200, 800), 0.5);
  assert.equal(sceneProgress(50, 1200, 800), 0);
  assert.equal(sceneProgress(0, 800, 800), 0);
});
test("smoothstep phases preserve start and end poses", () => {
  assert.equal(smoothstep(0.2, 1, 0), 0);
  assert.equal(smoothstep(0.2, 1, 1), 1);
  assert.ok(Math.abs(smoothstep(0.2, 1, 0.6) - 0.5) < 1e-10);
  assert.equal(clamp(-1), 0);
  assert.equal(clamp(2), 1);
});
test("links reject executable URLs and phone is correct", () => {
  assert.equal(safeWebUrl("javascript:alert(1)"), "");
  assert.equal(safeWebUrl("data:text/html,test"), "");
  assert.equal(
    safeWebUrl("https://t.me/Howard_Roar"),
    "https://t.me/Howard_Roar",
  );
  assert.equal(phoneUrl(site.phone), "tel:+79180043030");
  assert.equal(phoneUrl("not-a-phone"), "");
  assert.equal(
    escapeHtml('<script>"test"&'),
    "&lt;script&gt;&quot;test&quot;&amp;",
  );
});
test("content uses exact project name and approved reference rates", () => {
  assert.equal(site.projects[0].title, "Алик и Катрина");
  assert.equal(site.prices.wedding, 5000);
  assert.equal(site.prices.birthday, 3000);
  assert.equal(site.prices.music, 500);
  assert.equal(site.prices.rush, 1500);
  assert.equal(site.prices.personal, 150);
  assert.equal(site.prices.extension, 200);
  assert.equal(money(5000).replace(/\s/g, ""), "5000₽");
});
test("landing has 8 sections, no data collection form and no technical sales jargon", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.equal((html.match(/<section\b/g) || []).length, 8);
  assert.doesNotMatch(html, /<form\b|бриф|хостинг/iu);
  assert.match(html, /Стоимость\s*<br\s*\/?>\s*после обсуждения/);
  assert.match(html, /lang="ru"/);
  const css = readFileSync(
    new URL("../src/styles.css", import.meta.url),
    "utf8",
  );
  assert.match(css, /prefers-reduced-motion/);
});

test("FAQ has one exclusive group and exactly one initially open answer", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const faq = html.match(/<section id="faq"[\s\S]*?<\/section>/)?.[0];
  assert.ok(faq);
  const items = faq.match(/<details\b[^>]*>/g) || [];
  assert.equal(items.length, 8);
  items.forEach((item) => assert.match(item, /name="invitation-faq"/));
  assert.equal(items.filter((item) => /\bopen(?:\s|>)/.test(item)).length, 1);
  assert.match(faq, /Остались\s+<br\s*\/?>вопросы\?/);
});
