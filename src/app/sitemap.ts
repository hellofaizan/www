import { MetadataRoute } from "next";
import { getPublishedPosts } from "~/lib/posts";
import { absoluteUrl } from "~/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/about", "/projects", "/notes", "/contact", "/resume"];

  return [
    ...pages.map((path) => ({ url: absoluteUrl(path) })),
    ...getPublishedPosts().map((post) => ({
      url: absoluteUrl(`/${post.slug}`),
      lastModified: post.updated ?? post.date,
    })),
  ];
}
