import { ArrowLeft, Pencil } from "lucide-react";
import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "~/components/json-ld";
import { MDXComponent } from "~/components/mdxcomponent";
import { PostGrid, PostMeta } from "~/components/post-card";
import SectionSeparator from "~/components/separator";
import { projectsData } from "~/data/portfolio";
import { getPublishedPosts } from "~/lib/posts";
import { absoluteUrl, siteConfig } from "~/lib/site";
import { postData } from "~/lib/structured-data";
import "~/styles/mdx.css";

interface PageProps {
  params: { slug: string };
}

export const dynamicParams = false;

function getPost(slug: string) {
  return getPublishedPosts().find(({ slugAsParams }) => slugAsParams === slug);
}

export function generateStaticParams() {
  return getPublishedPosts().map((post) => ({ slug: post.slugAsParams }));
}

export function generateMetadata({ params }: PageProps): Metadata {
  const post = getPost(params.slug);
  if (!post) return {};

  const url = absoluteUrl(`/${post.slug}`);

  return {
    title: post.title.includes(siteConfig.name)
      ? { absolute: post.title }
      : post.title,
    description: post.description,
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.description,
      type: "article",
      url,
      siteName: siteConfig.name,
      locale: "en_US",
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: [absoluteUrl("/about")],
    },
    twitter: {
      card: "summary_large_image",
      site: siteConfig.twitter,
      creator: siteConfig.twitter,
      title: post.title,
      description: post.description,
    },
  };
}

export default function Page({ params }: PageProps) {
  const post = getPost(params.slug);
  if (!post) notFound();

  const morePosts = getPublishedPosts()
    .filter(({ slug }) => slug !== post.slug)
    .slice(0, 2);

  const postProjects = projectsData.filter(({ slug }) =>
    post.projects.includes(slug)
  );

  return (
    <main className="flex flex-col gap-8">
      <JsonLd data={postData(post)} />
      <div>
        <Link
          href="/notes"
          className="-ml-2 inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ArrowLeft size={16} aria-hidden />
          All posts
        </Link>
        <h1 className="mt-4 text-balance text-3xl font-bold tracking-tight md:text-4xl">
          {post.title}
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground md:text-sm">
          <Link href="/about" className="font-medium text-foreground hover:underline">
            {siteConfig.name}
          </Link>
          <PostMeta post={post} />
        </div>
      </div>

      {post.cover ? (
        <Image
          src={post.cover.src}
          alt={post.cover.alt}
          width={1920}
          height={1080}
          sizes="(min-width: 768px) 768px, 100vw"
          priority
          className="h-auto w-full rounded-xl border"
        />
      ) : null}

      <MDXComponent code={post.body} />

      {postProjects.length > 0 ? (
        <p className="text-sm text-muted-foreground">
          {postProjects.length > 1 ? "Projects" : "Project"} in this post:{" "}
          {postProjects.map(({ slug, title }, index) => (
            <span key={slug}>
              {index > 0 ? ", " : null}
              <Link
                href={`/projects/${slug}`}
                className="font-medium text-foreground underline decoration-dashed underline-offset-4 hover:text-blue-500"
              >
                {title}
              </Link>
            </span>
          ))}
        </p>
      ) : null}

      <a
        href={`https://github.com/hellofaizan/www/blob/master/content/${post.slug}.mdx`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex w-fit items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
      >
        <Pencil size={14} aria-hidden />
        Edit this page on GitHub
      </a>

      {morePosts.length > 0 ? (
        <section className="flex flex-col gap-4">
          <SectionSeparator title="More posts" link="/notes" heading />
          <PostGrid posts={morePosts} />
        </section>
      ) : null}
    </main>
  );
}
