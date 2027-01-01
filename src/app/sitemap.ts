import { MetadataRoute } from "next";
import { projectsData } from "~/data/portfolio";
import { projectPages } from "~/data/project-pages";
import { getPublishedPosts } from "~/lib/posts";
import { absoluteUrl } from "~/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/about", "/projects", "/notes", "/contact", "/resume"];

  return [
    ...pages.map((path) => ({ url: absoluteUrl(path) })),
    ...projectsData.map(({ slug }) => ({
      url: absoluteUrl(`/projects/${slug}`),
      lastModified: projectPages[slug]?.updated,
    })),
    ...getPublishedPosts().map((post) => ({
      url: absoluteUrl(`/${post.slug}`),
      lastModified: post.updated ?? post.date,
    })),
  ];
}
