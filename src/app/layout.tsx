import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import "~/styles/globals.css";
import { ThemeProvider } from "~/hooks/theme-provider";
import Script from "next/script";
import { SiteShell } from "~/components/site-shell";
import { JsonLd } from "~/components/json-ld";
import { SITE_URL, siteConfig } from "~/lib/site";
import { siteGraph } from "~/lib/structured-data";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#121212" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: siteConfig.title, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name, url: SITE_URL }],
  creator: siteConfig.name,
  alternates: {
    types: { "application/rss+xml": `${SITE_URL}/feed.xml` },
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
    other: [
      {
        rel: "mask-icon",
        url: "/safari-pinned-tab.svg",
        color: "#5bbad5",
      },
    ],
  },
  manifest: "/site.webmanifest",
  other: {
    "msapplication-TileColor": "#da532c",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  category: "technology",
  referrer: "origin-when-cross-origin",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={
          GeistSans.className + " min-h-dvh md:min-h-screen bg-background"
        }
      >
        <JsonLd data={siteGraph} />
        {/* Seline Analytics */}
        <Script
          src="https://cdn.seline.com/seline.js"
          data-token="e7f537364cf1487"
          strategy="afterInteractive"
        />

        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <SiteShell>{children}</SiteShell>
        </ThemeProvider>
        <Script
          defer
          src="https://umami-beta-seven.vercel.app/script.js"
          data-website-id="92e2a7bc-f079-4387-be70-0ad0b202b7a8"
        ></Script>
      </body>
    </html>
  );
}
