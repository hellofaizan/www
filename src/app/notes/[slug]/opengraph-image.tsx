import { notFound } from "next/navigation";
import { ogSize, renderOgImage } from "~/lib/og";
import { getPublishedPosts } from "~/lib/posts";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Blog post by Mohammad Faizan";

export function generateStaticParams() {
  return getPublishedPosts().map((post) => ({ slug: post.slugAsParams }));
}

export default function Image({ params }: { params: { slug: string } }) {
  const post = getPublishedPosts().find(
    ({ slugAsParams }) => slugAsParams === params.slug
  );
  if (!post) notFound();

  return renderOgImage({ title: post.title, subtitle: "Mohammad Faizan" });
}
