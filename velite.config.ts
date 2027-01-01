import { defineConfig, defineCollection, s } from "velite";
import rehypeSlug from "rehype-slug";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeAutoLinkHeadings from "rehype-autolink-headings";
import { h } from "hastscript";
import remarkGfm from "remark-gfm"; // Import remark-gfm
import remarkToc from "remark-toc"; // Import remark-toc

const computedFields = <T extends { slug: string }>(data: T) => ({
  ...data,
  slugAsParams: data.slug.split("/").slice(1).join("/"),
});

const notes = defineCollection({
  name: "Note",
  pattern: "notes/**/*.mdx",
  schema: s
    .object({
      slug: s.path(),
      title: s.string().max(99),
      description: s.string().max(999).optional(),
      date: s.isodate(),
      updated: s.isodate().optional(),
      published: s.boolean().default(true),
      featured: s.boolean().default(false),
      /** Slugs of the projects this post is about, from src/data/portfolio.ts. */
      projects: s.array(s.string()).default([]),
      /**
       * Pictures in public/: "src" (1920 x 1080) is at the top of the post, and
       * "share" (a 1200 x 630 JPEG) is its share preview.
       */
      cover: s
        .object({ src: s.string(), share: s.string(), alt: s.string() })
        .optional(),
      Author: s.string().max(99),
      AuthorUrl: s.string().optional(),
      body: s.mdx(),
      metadata: s.metadata(),
    })
    .transform(computedFields),
});

export default defineConfig({
  root: "content",
  output: {
    data: ".velite",
    assets: "public/static",
    base: "/static/",
    name: "[name]-[hash:6].[ext]",
    clean: true,
  },
  collections: { notes },
  mdx: {
    rehypePlugins: [
      rehypeSlug,
      [
        rehypePrettyCode,
        {
          theme: "github-dark",
          transformers: [],
        },
      ],
      [
        rehypeAutoLinkHeadings,
        {
          behavior: "append",
          properties: {
            className: ["anchor-link"],
            ariaLabel: "Link to section",
          },
          content: h("span", { className: "anchor-icon" }, "#"),
        },
      ],
    ],
    remarkPlugins: [
      remarkGfm, // Add remark-gfm
      remarkToc, // Add remark-toc
    ],
  },
});
