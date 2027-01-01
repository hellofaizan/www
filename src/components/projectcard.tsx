import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { PortfolioCard } from "~/components/portfolio-card";
import { PortfolioHighlights } from "~/components/portfolio-highlights";
import { ProjectBadges, ProjectLinks } from "~/components/project-links";

interface ProjectCardProps {
  title: string;
  slug: string;
  description?: string;
  stack?: string;
  logo: string;
  link?: string;
  github?: string;
  status?: string;
  highlights?: string[];
  team?: boolean;
  headingLevel?: "h2" | "h3";
}

export default function ProjectCard(props: ProjectCardProps) {
  const Heading = props.headingLevel ?? "h3";
  const pageUrl = `/projects/${props.slug}`;

  return (
    <PortfolioCard className="flex flex-col gap-4">
      <div className="flex items-start gap-3">
        <div
          className="flex h-[4.5rem] w-[4.5rem] shrink-0 items-center justify-center rounded-xl bg-muted/60 ring-1 ring-border/50"
          aria-hidden
        >
          <Image
            src={props.logo}
            alt=""
            className="h-11 w-11"
            height={44}
            width={44}
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Heading className="text-lg font-semibold tracking-tight md:text-xl">
              <Link href={pageUrl} className="hover:text-blue-500 hover:underline">
                {props.title}
              </Link>
            </Heading>
            <ProjectBadges status={props.status} team={props.team} />
          </div>
          {props.description ? (
            <p className="mt-1 text-sm font-medium text-foreground/90">
              {props.description}
            </p>
          ) : null}
          {props.stack ? (
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {props.stack}
            </p>
          ) : null}
        </div>
      </div>

      <ProjectLinks title={props.title} link={props.link} github={props.github} />

      {props.highlights && props.highlights.length > 0 ? (
        <PortfolioHighlights items={props.highlights} />
      ) : null}

      <Link
        href={pageUrl}
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        More about {props.title}
        <ArrowRight size={14} aria-hidden />
      </Link>
    </PortfolioCard>
  );
}
