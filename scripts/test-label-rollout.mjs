import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CLEANING_LABEL_CARDS, getCleaningLabelGuidance } from "../src/lib/cleaning-label-guide.ts";

const surfaces = ["floor", "bowl", "litter-box"];
const jobs = ["routine", "mess", "disinfect"];
assert.equal(CLEANING_LABEL_CARDS.length, 6);
assert.equal(new Set(CLEANING_LABEL_CARDS.map((card) => card.id)).size, 6);
for (const card of CLEANING_LABEL_CARDS) {
  assert.match(card.scenario, /illustrative/i);
  assert.match(card.checkedAt, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(new URL(card.source.href).protocol, "https:");
  assert.ok(card.limit && card.labelChecks.length >= 2);
}
for (const surface of surfaces) {
  const titles = jobs.map((job) => {
    const guide = getCleaningLabelGuidance(surface, job);
    assert.equal(guide.cards.length, 2);
    assert.ok(guide.cards.every((card) => card.surface === surface));
    assert.ok(guide.steps.length >= 2 && guide.unknown);
    return guide.title;
  });
  assert.equal(new Set(titles).size, 3);
}
for (const [surface, job] of [["__proto__", "routine"], ["bowl", "toString"]]) {
  assert.equal(getCleaningLabelGuidance(surface, job).cards.length, 0);
}
const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
assert.doesNotMatch(read("src/app/layout.tsx"), /pagead2|playground\.google/i);
assert.match(read("src/app/layout.tsx"), /google-adsense-account/);
assert.doesNotMatch(read("src/components/ads/AdUnit.tsx"), /adsbygoogle|data-ad-slot/);
assert.match(read("src/components/analytics/affiliate-attribution.tsx"), /isProductionAnalyticsHost\(\) && hasAnalyticsConsent\(\)/);
assert.match(read("src/app/privacy/page.tsx"), /AdSense advertising is currently paused/);
console.log("PASS label guide: six dated examples, all nine decisions and safe unknown fallback; no site ad loader or ad placements");
