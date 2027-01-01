import { ExternalLink, Github } from "lucide-react";
import Link from "next/link";
import { Button } from "~/components/ui/button";

interface ProjectLinksProps {
  title: string;
  link?: string;
  github?: string;
}

export function ProjectLinks({ title, link, github }: ProjectLinksProps) {
  if (!link && !github) return null;

  return (
    <div
      className="flex flex-wrap gap-2"
      role="group"
      aria-label={`${title} project links`}
    >
      {link ? (
        <Button
          asChild
          size="default"
          className="flex-1 gap-2 rounded-lg sm:flex-none"
        >
          <Link
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${title} live site (opens in new tab)`}
            data-sln-event={`user: Project ${title} live visited`}
          >
            <ExternalLink size={16} aria-hidden />
            Live site
          </Link>
        </Button>
      ) : null}
      {github ? (
        <Button
          asChild
          variant="outline"
          size="default"
          className="flex-1 gap-2 rounded-lg sm:flex-none"
        >
          <Link
            href={github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View ${title} source code on GitHub (opens in new tab)`}
            data-sln-event={`user: Project ${title} github visited`}
          >
            <Github size={16} aria-hidden />
            GitHub
          </Link>
        </Button>
      ) : null}
    </div>
  );
}

const badgeClass =
  "rounded-full border px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide";

interface ProjectBadgesProps {
  status?: string;
  team?: boolean;
}

export function ProjectBadges({ status, team }: ProjectBadgesProps) {
  return (
    <>
      {status ? (
        <span
          className={`${badgeClass} border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400`}
        >
          {status}
        </span>
      ) : null}
      {team ? (
        <span className={`${badgeClass} border-border bg-muted/60 text-muted-foreground`}>
          Team project
        </span>
      ) : null}
    </>
  );
}
