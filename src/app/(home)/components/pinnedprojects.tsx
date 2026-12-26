import ProjectCard from "~/components/projectcard";
import { projectsData } from "~/data/portfolio";

/** The home page shows the start of each project; /projects has the rest. */
const HOME_HIGHLIGHTS = 2;

export default function Pinnedprojects() {
  return (
    <div className="flex flex-col gap-4">
      {projectsData.map((project) => (
        <ProjectCard
          key={project.title}
          {...project}
          highlights={project.highlights.slice(0, HOME_HIGHLIGHTS)}
        />
      ))}
    </div>
  );
}
