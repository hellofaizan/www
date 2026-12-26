import { ChevronDown } from "lucide-react";

interface TableOfContentsProps {
  headings: Array<{ id: string; text: string }>;
}

export function TableOfContents({ headings }: TableOfContentsProps) {
  if (headings.length < 3) return null;

  return (
    <details className="not-prose group mb-6 rounded-xl border border-border/80 bg-card/50 px-4 py-3 dark:bg-card/30">
      <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold [&::-webkit-details-marker]:hidden">
        On this page
        <ChevronDown
          size={16}
          className="text-muted-foreground transition-transform group-open:rotate-180"
          aria-hidden
        />
      </summary>
      <ul className="mt-3 space-y-2 text-sm">
        {headings.map(({ id, text }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {text.replace(/#$/, "").trim()}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
