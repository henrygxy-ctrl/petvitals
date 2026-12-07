import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import ts from "typescript";
import matter from "gray-matter";

const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, "..");
const posts = fs.readdirSync(path.join(root, "src/content/blog")).filter((name) => name.endsWith(".mdx")).map((name) => matter(fs.readFileSync(path.join(root, "src/content/blog", name), "utf8")).data);
const constants = { SITE_BASE_URL: "https://www.getpetvitals.com", SITE_NAME: "PetVitals", SITE_DESCRIPTION: "Pet safety guides" };
function load(file, overrides, globals = {}) {
  const exports = {};
  const code = ts.transpileModule(fs.readFileSync(path.join(root, file), "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  vm.runInNewContext(code, { exports, require: (name) => overrides[name] || require(name), URL, Response, ...globals });
  return exports;
}
const rss = load("src/app/blog/rss.xml/route.ts", { "@/lib/blog": { getAllPosts: () => posts }, "@/lib/constants": constants });
const full = await (await rss.GET()).text();
assert.equal((full.match(/<item>/g) || []).length, posts.length);
const launch = await (await rss.GET(new Request(`${constants.SITE_BASE_URL}/blog/rss.xml?channel=pinterest`))).text();
assert.equal((launch.match(/<item>/g) || []).length, 5);
const pathLaunch = await (await rss.GET(new Request(`${constants.SITE_BASE_URL}/pinterest/rss.xml`))).text();
assert.equal((pathLaunch.match(/<item>/g) || []).length, 5);
assert.equal(pathLaunch, launch);
assert.match(pathLaunch, /href="https:\/\/www.getpetvitals.com\/pinterest\/rss.xml"/);
assert.equal((launch.match(/width="1000" height="1500"/g) || []).length, 5);
assert.match(launch, /utm_source=pinterest&amp;utm_medium=organic_social/);
assert.match(launch, /format=pin&amp;v=/);
assert.doesNotMatch(launch.replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, ""), /&(?!(?:amp|lt|gt|apos|quot);)/);
assert.match(full, /xmlns:media="http:\/\/search.yahoo.com\/mrss\/"/);
console.log("PASS RSS: full feed preserved, five launch posts, portrait images, source tagging and valid XML escaping");

let copied;
const events = [];
const share = load("src/components/share/share-guide.tsx", {
  react: { useEffect() {}, useState: (value) => [value, () => {}] },
  "next/navigation": { usePathname: () => "/blog/example" },
  "@/lib/constants": constants,
  "@/lib/analytics": { trackAnalyticsEvent: (...args) => events.push(args) },
}, { navigator: { clipboard: { writeText: async (value) => { copied = value; } } } });
const tree = share.ShareGuide({ title: "Pet care", href: "/insurance?email=private#details" });
await tree.props.children[0].props.onClick();
const url = new URL(copied);
assert.equal(url.origin, constants.SITE_BASE_URL);
assert.equal(url.pathname, "/insurance");
assert.equal(url.searchParams.get("utm_source"), "reader_share");
assert.doesNotMatch(copied, /email|private|#details/);
assert.ok(events.some(([name]) => name === "guide_link_copied"));
assert.ok(!events.some(([name]) => name === "guide_share_complete"));
console.log("PASS sharing: clean tagged URL, query/fragment removed and copy distinguished from completed sharing");
