import type { Note } from "#site/content";
import { experienceData, projectsData, type ProjectEntry } from "~/data/portfolio";
import type { ProjectPage } from "~/data/project-pages";
import { absoluteUrl, profileLinks, siteConfig } from "~/lib/site";

const PERSON_ID = `${absoluteUrl("/")}#person`;
const WEBSITE_ID = `${absoluteUrl("/")}#website`;

const personRef = { "@id": PERSON_ID };

const person = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: siteConfig.name,
  givenName: "Mohammad",
  familyName: "Faizan",
  alternateName: ["Faizan", "hellofaizan"],
  url: absoluteUrl("/"),
  image: absoluteUrl("/hellofaizan.png"),
  jobTitle: "Full-Stack and Android Developer",
  description: siteConfig.description,
  disambiguatingDescription:
    "Software developer from Kashmir, India. Not the cricketer of the same name.",
  address: {
    "@type": "PostalAddress",
    addressRegion: "Jammu and Kashmir",
    addressCountry: "IN",
  },
  affiliation: {
    "@type": "CollegeOrUniversity",
    name: "National Institute of Technology Srinagar",
    alternateName: "NIT Srinagar",
    url: "https://nitsri.ac.in",
  },
  worksFor: experienceData.map(({ company, link }) => ({
    "@type": "Organization",
    name: company,
    url: link,
  })),
  knowsAbout: [
    "Next.js",
    "React",
    "TypeScript",
    "PostgreSQL",
    "Kotlin",
    "Jetpack Compose",
    "Android development",
  ],
  sameAs: profileLinks.map(({ link }) => link),
};

const website = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  name: siteConfig.name,
  alternateName: "hellofaizan",
  url: absoluteUrl("/"),
  inLanguage: "en",
  publisher: personRef,
};

/** Sent on every page, so each one says who the site belongs to. */
export const siteGraph = {
  "@context": "https://schema.org",
  "@graph": [website, person],
};

export const aboutPageData = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: absoluteUrl("/about"),
  name: `About ${siteConfig.name}`,
  isPartOf: { "@id": WEBSITE_ID },
  mainEntity: personRef,
};

const projectUrl = (slug: string) => absoluteUrl(`/projects/${slug}`);
const appId = (slug: string) => `${projectUrl(slug)}#app`;

function breadcrumbs(crumbs: Array<{ name: string; item: string }>) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      ...crumb,
    })),
  };
}

export const projectsPageData = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  url: absoluteUrl("/projects"),
  name: `Projects by ${siteConfig.name}`,
  isPartOf: { "@id": WEBSITE_ID },
  mainEntity: {
    "@type": "ItemList",
    itemListElement: projectsData.map((project, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: project.title,
      url: projectUrl(project.slug),
    })),
  },
};

/** The app on a project's own page. Team projects list a contributor, not an author. */
export function projectData(project: ProjectEntry, page: ProjectPage) {
  const url = projectUrl(project.slug);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": url,
        url,
        name: page.metaTitle,
        description: page.metaDescription,
        dateModified: page.updated,
        inLanguage: "en",
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": appId(project.slug) },
      },
      {
        "@type": page.appType,
        "@id": appId(project.slug),
        name: project.title,
        description: page.metaDescription,
        applicationCategory: page.appCategory,
        operatingSystem: page.operatingSystem,
        image: absoluteUrl(project.logo),
        url: project.link || url,
        sameAs: project.github,
        ...(project.team ? { contributor: personRef } : { author: personRef }),
      },
      breadcrumbs([
        { name: "Home", item: absoluteUrl("/") },
        { name: "Projects", item: absoluteUrl("/projects") },
        { name: project.title, item: url },
      ]),
    ],
  };
}

export const blogPageData = {
  "@context": "https://schema.org",
  "@type": "Blog",
  url: absoluteUrl("/notes"),
  name: `${siteConfig.name}'s blog`,
  isPartOf: { "@id": WEBSITE_ID },
  author: personRef,
};

export function postData(post: Note) {
  const url = absoluteUrl(`/${post.slug}`);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: post.title,
        description: post.description,
        image: `${url}/opengraph-image`,
        datePublished: post.date,
        dateModified: post.updated ?? post.date,
        url,
        mainEntityOfPage: url,
        inLanguage: "en",
        author: personRef,
        publisher: personRef,
        ...(post.projects.length > 0
          ? {
              mentions: post.projects.map((slug) => ({
                "@type": "WebPage",
                "@id": projectUrl(slug),
                url: projectUrl(slug),
              })),
            }
          : {}),
      },
      breadcrumbs([
        { name: "Home", item: absoluteUrl("/") },
        { name: "Blog", item: absoluteUrl("/notes") },
        { name: post.title, item: url },
      ]),
    ],
  };
}
