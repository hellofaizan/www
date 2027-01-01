import type { Metadata } from "next";

/**
 * The domain without "www" redirects to this one, so every canonical address,
 * sitemap entry and structured data link has to use the "www" version.
 */
export const SITE_URL = "https://www.mohammadfaizan.com";

export const siteConfig = {
  name: "Mohammad Faizan",
  title: "Mohammad Faizan | Full-Stack and Android Developer, NIT Srinagar",
  description:
    "Mohammad Faizan is a full-stack and Android developer and a B.Tech student at NIT Srinagar in Kashmir, India. See his Next.js and Kotlin projects, blog and resume.",
  email: "faizancurious@gmail.com",
  twitter: "@curiousfaizaan",
};

export const profileLinks = [
  { name: "LinkedIn", link: "https://www.linkedin.com/in/hellofaizaan/", icon: "linkedin" },
  { name: "GitHub", link: "https://github.com/hellofaizan", icon: "github" },
  { name: "Peerlist", link: "https://peerlist.io/hellofaizan", icon: "peerlist" },
  { name: "Medium", link: "https://medium.com/@mohammadfaizaan", icon: "medium" },
  { name: "X/Twitter", link: "https://x.com/curiousfaizaan", icon: "x" },
  { name: "Instagram", link: "https://www.instagram.com/hellofaizaan", icon: "instagram" },
] as const;

export function absoluteUrl(path = "/") {
  return path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  /** Set when the page's folder has its own opengraph-image file. */
  hasOwnImage?: boolean;
}

/** Title, description, canonical address and share preview for a normal page. */
export function pageMetadata({
  title,
  description,
  path,
  hasOwnImage = false,
}: PageMetadataOptions): Metadata {
  const url = absoluteUrl(path);
  const shareImage = hasOwnImage
    ? {}
    : {
        images: [
          { url: "/og.png", width: 1200, height: 630, alt: siteConfig.title },
        ],
      };

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      ...shareImage,
      siteName: siteConfig.name,
      locale: "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      site: siteConfig.twitter,
      creator: siteConfig.twitter,
      title,
      description,
      ...shareImage,
    },
  };
}
