import { JsonLd } from "~/components/json-ld";
import { PostGrid } from "~/components/post-card";
import { getPublishedPosts } from "~/lib/posts";
import { pageMetadata } from "~/lib/site";
import { blogPageData } from "~/lib/structured-data";

export const metadata = pageMetadata({
  title: "Blog | Mohammad Faizan, Full-Stack and Android Developer",
  description:
    "Mohammad Faizan writes about the apps he builds with Next.js, TypeScript, PostgreSQL, Kotlin and Jetpack Compose.",
  path: "/notes",
});

export default function NotesPage() {
  const posts = getPublishedPosts();

  return (
    <main className="flex flex-col gap-6">
      <JsonLd data={blogPageData} />
      <div>
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Blog</h1>
        <p className="mt-1 text-muted-foreground">
          Notes on the web and Android apps I build. I also have older posts on{" "}
          <a
            href="https://medium.com/@mohammadfaizaan"
            target="_blank"
            rel="me noopener noreferrer"
            className="underline decoration-dashed underline-offset-4 hover:text-blue-500"
          >
            Medium
          </a>
          .
        </p>
      </div>
      {posts.length > 0 ? (
        <PostGrid posts={posts} headingLevel="h2" showCover />
      ) : (
        <p className="text-muted-foreground">No posts yet.</p>
      )}
    </main>
  );
}
