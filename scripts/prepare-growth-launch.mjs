import fs from "node:fs/promises";
import path from "node:path";

const output = path.resolve(process.argv[2] || "work/growth-launch");
const base = process.argv[3] || "https://www.getpetvitals.com";
const response = await fetch(`${base}/blog/rss.xml?channel=pinterest`);
if (!response.ok) throw new Error(`Feed returned ${response.status}`);
const feed = await response.text();
const items = [...feed.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((match) => match[1]);
if (items.length !== 5) throw new Error("Expected five reviewed launch posts");
await fs.mkdir(output, { recursive: true });
const copy = [];
for (const [index, item] of items.entries()) {
  const title = item.match(/<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>/)[1];
  const description = item.match(/<description><!\[CDATA\[([\s\S]*?)\]\]><\/description>/)[1];
  const link = item.match(/<link>(.*?)<\/link>/)[1].replaceAll("&amp;", "&");
  const imageUrl = item.match(/<media:content url="([^"]+)"/)[1].replaceAll("&amp;", "&");
  const image = await fetch(imageUrl.replace("https://www.getpetvitals.com", base));
  if (!image.ok) throw new Error(`Image returned ${image.status}: ${imageUrl}`);
  const png = Buffer.from(await image.arrayBuffer());
  if (png.toString("hex", 0, 8) !== "89504e470d0a1a0a" || png.readUInt32BE(16) !== 1000 || png.readUInt32BE(20) !== 1500) throw new Error("Invalid portrait PNG");
  const filename = `pin-${index + 1}.png`;
  await fs.writeFile(path.join(output, filename), png);
  copy.push(`${index + 1}. ${title}\n${description}\nDestination: ${link}\nImage: ${filename}`);
}
await fs.writeFile(path.join(output, "launch-copy.txt"), "Prepared Pinterest launch material - not yet published.\n\n" + copy.join("\n\n"));
console.log(`Prepared ${items.length} validated portrait images and matching copy in ${output}`);
