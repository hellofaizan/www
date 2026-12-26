import { getPublishedPosts } from "~/lib/posts";
import { absoluteUrl, siteConfig } from "~/lib/site";

export const dynamic = "force-static";

function escapeXml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function GET() {
  const items = getPublishedPosts()
    .map((post) => {
      const url = absoluteUrl(`/${post.slug}`);
      return `<item><title>${escapeXml(post.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${new Date(post.date).toUTCString()}</pubDate><description>${escapeXml(post.description ?? "")}</description></item>`;
    })
    .join("");

  const feed = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${siteConfig.name}'s blog</title><link>${absoluteUrl("/notes")}</link><atom:link href="${absoluteUrl("/feed.xml")}" rel="self" type="application/rss+xml"/><description>Notes on web and Android development by ${siteConfig.name}.</description><language>en</language>${items}</channel></rss>`;

  return new Response(feed, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
