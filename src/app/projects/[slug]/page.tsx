import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Facts } from "~/components/facts";
import { JsonLd } from "~/components/json-ld";
import { PortfolioHighlights } from "~/components/portfolio-highlights";
import { PostGrid } from "~/components/post-card";
import { ProjectBadges, ProjectLinks } from "~/components/project-links";
import SectionSeparator from "~/components/separator";
import { projectsData } from "~/data/portfolio";
import { projectPages } from "~/data/project-pages";
import { parseHighlightedText } from "~/lib/highlight-text";
import { getPostsAboutProject } from "~/lib/posts";
import { pageMetadata } from "~/lib/site";
import { projectData } from "~/lib/structured-data";

interface PageProps {
  params: { slug: string };
}

export const dynamicParams = false;

const headingClass = "text-lg font-semibold tracking-tight md:text-xl";
const textClass = "text-sm dark:text-[rgb(192,192,192)] md:text-base";

export function generateStaticParams() {
  return projectsData.map(({ slug }) => ({ slug }));
}

export function generateMetadata({ params }: PageProps): Metadata {
  const page = projectPages[params.slug];
  if (!page) return {};

  return pageMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    path: `/projects/${params.slug}`,
    hasOwnImage: true,
  });
}

export default function ProjectPage({ params }: PageProps) {
  const project = projectsData.find(({ slug }) => slug === params.slug);
  const page = projectPages[params.slug];
  if (!project || !page) notFound();

  const posts = getPostsAboutProject(project.slug);

  return (
    <main className="flex flex-col gap-8">
      <JsonLd data={projectData(project, page)} />
      <div>
        <Link
          href="/projects"
          className="-ml-2 inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ArrowLeft size={16} aria-hidden />
          All projects
        </Link>
        <div className="mt-4 flex items-start gap-4">
          <div
            className="flex h-[4.5rem] w-[4.5rem] shrink-0 items-center justify-center rounded-xl bg-muted/60 ring-1 ring-border/50"
            aria-hidden
          >
            <Image src={project.logo} alt="" className="h-11 w-11" height={44} width={44} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight md:text-4xl">
                {project.title}
              </h1>
              <ProjectBadges status={project.status} team={project.team} />
            </div>
            <p className="mt-1 text-sm text-muted-foreground md:text-base">
              {project.description}
            </p>
          </div>
        </div>
      </div>

      <p className={textClass}>{parseHighlightedText(page.intro)}</p>

      <ProjectLinks title={project.title} link={project.link} github={project.github} />

      <Facts items={page.facts} />

      {page.sections.map(({ title, text, items, ordered }) => {
        const List = ordered ? "ol" : "ul";
        return (
          <section key={title} className="flex flex-col gap-2">
            <h2 className={headingClass}>{title}</h2>
            {text ? <p className={textClass}>{text}</p> : null}
            {items ? (
              <List
                className={`${textClass} space-y-1.5 pl-5 ${ordered ? "list-decimal" : "list-disc"}`}
              >
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </List>
            ) : null}
          </section>
        );
      })}

      {/* On a team project, the "My part" section covers this. */}
      {project.team ? null : (
        <section className="flex flex-col gap-2">
          <h2 className={headingClass}>How I built it</h2>
          <PortfolioHighlights
            items={page.built ?? project.highlights}
            className="md:text-base"
          />
        </section>
      )}

      {posts.length > 0 ? (
        <section className="flex flex-col gap-4">
          <SectionSeparator title={`Posts about ${project.title}`} link="/notes" heading />
          <PostGrid posts={posts} />
        </section>
      ) : null}
    </main>
  );
}
