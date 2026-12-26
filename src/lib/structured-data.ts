import type { Note } from "#site/content";
import { projectsData } from "~/data/portfolio";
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
      item: {
        "@type": "SoftwareSourceCode",
        name: project.title,
        description: project.description,
        codeRepository: project.github,
        ...(project.link ? { url: project.link } : {}),
        ...(project.team ? { contributor: personRef } : { author: personRef }),
      },
    })),
  },
};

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
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: absoluteUrl("/") },
          { name: "Blog", item: absoluteUrl("/notes") },
          { name: post.title, item: url },
        ].map((crumb, index) => ({
          "@type": "ListItem",
          position: index + 1,
          ...crumb,
        })),
      },
    ],
  };
}
