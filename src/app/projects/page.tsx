import { JsonLd } from "~/components/json-ld";
import ProjectCard from "~/components/projectcard";
import { projectsData } from "~/data/portfolio";
import { pageMetadata } from "~/lib/site";
import { projectsPageData } from "~/lib/structured-data";

export const metadata = pageMetadata({
  title: "Projects | Mohammad Faizan, Full-Stack and Android Developer",
  description:
    "Web, Android and desktop projects by Mohammad Faizan, including Unilink, HabitQuest, Playlist Trimmer, Curtain AI and SnapSense, with live sites and source code.",
  path: "/projects",
});

export default function ProjectsPage() {
  return (
    <main className="flex flex-col gap-6 md:gap-8">
      <JsonLd data={projectsPageData} />
      <div>
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
          Projects
        </h1>
        <p className="mt-1 text-muted-foreground">
          Web apps, an Android app, and team projects in AI and desktop tools.
        </p>
      </div>
      <div className="flex flex-col gap-6">
        {projectsData.map((project) => (
          <ProjectCard key={project.title} {...project} headingLevel="h2" />
        ))}
      </div>
    </main>
  );
}
