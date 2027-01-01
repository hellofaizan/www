import { readFile } from "node:fs/promises";
import path from "node:path";
import { notFound } from "next/navigation";
import { ogSize, renderOgImage } from "~/lib/og";
import { getPublishedPosts } from "~/lib/posts";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Blog post by Mohammad Faizan";

export function generateStaticParams() {
  return getPublishedPosts().map((post) => ({ slug: post.slugAsParams }));
}

export default async function Image({ params }: { params: { slug: string } }) {
  const post = getPublishedPosts().find(
    ({ slugAsParams }) => slugAsParams === params.slug
  );
  if (!post) notFound();

  if (post.cover) {
    // A photo is several times smaller as a JPEG, and some apps skip big previews.
    const file = await readFile(
      path.join(process.cwd(), "public", post.cover.share)
    );
    return new Response(new Uint8Array(file), {
      headers: { "Content-Type": "image/jpeg" },
    });
  }

  return renderOgImage({ title: post.title, subtitle: "Mohammad Faizan" });
}
