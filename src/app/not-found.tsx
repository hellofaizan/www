import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "~/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="flex flex-col items-center gap-4 py-16 text-center">
      <h1 className="text-3xl font-bold tracking-tight">Page not found</h1>
      <p className="text-muted-foreground">
        This page doesn&apos;t exist, or it has moved.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button asChild size="sm" className="rounded-full">
          <Link href="/">Go home</Link>
        </Button>
        <Button asChild size="sm" variant="outline" className="rounded-full">
          <Link href="/projects">See projects</Link>
        </Button>
      </div>
    </main>
  );
}
