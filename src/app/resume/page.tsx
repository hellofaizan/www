import { Download, ExternalLink } from "lucide-react";
import { Button } from "~/components/ui/button";
import { pageMetadata } from "~/lib/site";

const RESUME_PATH = "/Resume.pdf";

export const metadata = pageMetadata({
  title: "Resume | Mohammad Faizan, Full-Stack and Android Developer",
  description:
    "Read or download the resume of Mohammad Faizan, a full-stack and Android developer and B.Tech student at NIT Srinagar.",
  path: "/resume",
});

export default function ResumePage() {
  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Resume</h1>
          <p className="mt-1 text-muted-foreground">
            Mohammad Faizan, full-stack and Android developer
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild size="sm" className="gap-2 rounded-full">
            <a href={RESUME_PATH} target="_blank" rel="noopener noreferrer">
              <ExternalLink size={16} aria-hidden />
              Open PDF
            </a>
          </Button>
          <Button asChild size="sm" variant="outline" className="gap-2 rounded-full">
            <a href={RESUME_PATH} download="Mohammad-Faizan-Resume.pdf">
              <Download size={16} aria-hidden />
              Download
            </a>
          </Button>
        </div>
      </div>
      {/* Most phone browsers can't show a PDF inside a page, so they get the buttons. */}
      <iframe
        src={RESUME_PATH}
        title="Mohammad Faizan resume"
        className="hidden h-[85svh] w-full rounded-xl border border-border/80 md:block"
      />
    </main>
  );
}
