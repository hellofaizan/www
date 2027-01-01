import { notFound } from "next/navigation";
import { projectsData } from "~/data/portfolio";
import { ogSize, renderOgImage } from "~/lib/og";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Project by Mohammad Faizan";

export function generateStaticParams() {
  return projectsData.map(({ slug }) => ({ slug }));
}

export default function Image({ params }: { params: { slug: string } }) {
  const project = projectsData.find(({ slug }) => slug === params.slug);
  if (!project) notFound();

  return renderOgImage({
    title: `${project.title}: ${project.description}`,
    subtitle: "Mohammad Faizan",
  });
}
