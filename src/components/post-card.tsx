import { ArrowUpRight, Calendar, Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Note } from "#site/content";
import { PortfolioCard } from "~/components/portfolio-card";
import { formatPostDate } from "~/lib/posts";
import { cn } from "~/lib/utils";

interface PostCardProps {
  post: Note;
  headingLevel?: "h2" | "h3";
  showCover?: boolean;
}

function PostCard({
  post,
  headingLevel: Heading = "h3",
  showCover = false,
}: PostCardProps) {
  return (
    <PortfolioCard className="group relative flex h-full flex-col gap-2 focus-within:border-foreground/30">
      {showCover && post.cover ? (
        <Image
          src={post.cover.src}
          alt={post.cover.alt}
          width={1920}
          height={1080}
          sizes="(min-width: 768px) 360px, 100vw"
          className="mb-2 h-auto w-full rounded-lg border"
        />
      ) : null}
      <Heading className="text-balance text-base font-semibold leading-snug tracking-tight md:text-lg">
        <Link
          href={`/${post.slug}`}
          className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring"
        >
          {post.title}
        </Link>
        <ArrowUpRight
          size={16}
          className="ml-1 inline shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          aria-hidden
        />
      </Heading>
      {post.description ? (
        <p className="line-clamp-3 text-sm text-muted-foreground">
          {post.description}
        </p>
      ) : null}
      <PostMeta post={post} className="mt-auto pt-1" />
    </PortfolioCard>
  );
}

interface PostGridProps {
  posts: Note[];
  headingLevel?: "h2" | "h3";
  /** Shows each post's picture, if it has one, at the top of its card. */
  showCover?: boolean;
}

export function PostGrid({ posts, headingLevel, showCover }: PostGridProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-3 md:gap-4",
        posts.length > 1 && "md:grid-cols-2"
      )}
    >
      {posts.map((post) => (
        <PostCard
          key={post.slug}
          post={post}
          headingLevel={headingLevel}
          showCover={showCover}
        />
      ))}
    </div>
  );
}

interface PostMetaProps {
  post: Note;
  className?: string;
}

export function PostMeta({ post, className = "" }: PostMetaProps) {
  return (
    <div
      className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground md:text-sm ${className}`}
    >
      <span className="inline-flex items-center gap-1.5">
        <Calendar size={14} aria-hidden />
        <time dateTime={post.date}>{formatPostDate(post.date)}</time>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Clock size={14} aria-hidden />
        {Math.max(1, post.metadata.readingTime)} min read
      </span>
    </div>
  );
}
