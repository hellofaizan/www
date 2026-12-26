import { Mail } from "lucide-react";
import EmailForm from "~/components/emailform";
import SectionSeparator from "~/components/separator";
import { SocialLinks } from "~/components/social-links";
import { Button } from "~/components/ui/button";
import { WhatsAppButton } from "~/components/whatsapp-button";
import { pageMetadata, siteConfig } from "~/lib/site";

export const metadata = pageMetadata({
  title: "Contact Mohammad Faizan | Full-Stack and Android Developer",
  description:
    "Contact Mohammad Faizan about a remote internship, a project or a question, by email, WhatsApp or LinkedIn.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <main className="flex flex-col gap-8 md:gap-10">
      <div>
        <h1 className="text-balance text-2xl font-bold tracking-tight md:text-3xl">
          Contact Mohammad Faizan
        </h1>
        <p className="mt-1 text-muted-foreground">
          I&apos;m looking for a remote internship in full-stack web or Android
          development. Questions and hellos are welcome too.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button asChild className="gap-2 rounded-lg">
          <a href={`mailto:${siteConfig.email}`}>
            <Mail size={16} aria-hidden />
            {siteConfig.email}
          </a>
        </Button>
        <WhatsAppButton />
      </div>

      <section>
        <h2 className="text-sm font-medium">Or leave your email</h2>
        <p className="text-xs text-muted-foreground">
          I&apos;ll get back to you as soon as I can.
        </p>
        <EmailForm />
      </section>

      <section className="flex flex-col gap-6">
        <SectionSeparator title="Find me online" heading />
        <SocialLinks />
      </section>
    </main>
  );
}
