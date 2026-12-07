import { getAllPosts } from "@/lib/blog";
import { SITE_NAME, SITE_BASE_URL, SITE_DESCRIPTION } from "@/lib/constants";

function escapeXml(value: string) {
  return value.replace(/[<>&'"]/g, (char) => {
    switch (char) {
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case "&":
        return "&amp;";
      case "'":
        return "&apos;";
      case '"':
        return "&quot;";
      default:
        return char;
    }
  });
}

export async function GET(request?: Request) {
  const url = new URL(request?.url || SITE_BASE_URL);
  const pinterest = url.pathname === "/pinterest/rss.xml" || url.searchParams.get("channel") === "pinterest";
  const launchSlugs = ["is-vinegar-floor-cleaner-safe-for-pets", "can-cats-walk-on-floors-after-mopping", "disinfectants-safe-for-cats", "pet-insurance-worth-it", "does-pet-insurance-cover-emergency-surgery"];
  const posts = pinterest ? getAllPosts().filter((post) => launchSlugs.includes(post.slug)) : getAllPosts();
  const latestPostDate = posts.reduce<Date | null>((latest, post) => {
    const postDate = new Date(post.date);
    return !latest || postDate > latest ? postDate : latest;
  }, null);

  const items = posts
    .map(
      (post) => `
    <item>
      <title><![CDATA[${post.title}]]></title>
      <link>${escapeXml(`${SITE_BASE_URL}/blog/${post.slug}${pinterest ? "?utm_source=pinterest&utm_medium=organic_social&utm_campaign=petvitals_guides" : ""}`)}</link>
      <guid isPermaLink="true">${SITE_BASE_URL}/blog/${post.slug}</guid>
      <description><![CDATA[${post.excerpt}]]></description>
      <media:content url="${escapeXml(`${SITE_BASE_URL}/api/og/blog/${post.slug}?format=${pinterest ? "pin" : "og"}&v=${post.updated || post.date}`)}" medium="image" type="image/png" width="${pinterest ? 1000 : 1200}" height="${pinterest ? 1500 : 630}" />
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <category>${escapeXml(post.category)}</category>
      ${post.tags.map((tag) => `<category>${escapeXml(tag)}</category>`).join("\n      ")}
    </item>`
    )
    .join("");

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${SITE_NAME} Blog</title>
    <link>${SITE_BASE_URL}/blog</link>
    <description>${SITE_DESCRIPTION}</description>
    <language>en-us</language>
    <lastBuildDate>${(latestPostDate ?? new Date("2026-07-11")).toUTCString()}</lastBuildDate>
    <atom:link href="${SITE_BASE_URL}${pinterest ? "/pinterest/rss.xml" : "/blog/rss.xml"}" rel="self" type="application/rss+xml"/>
    ${items}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
