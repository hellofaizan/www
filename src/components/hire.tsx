import EmailForm from "./emailform";
import { Separator } from "./ui/separator";
import { WhatsAppButton } from "./whatsapp-button";

export default function Hire() {
  return (
    <section
      aria-labelledby="hire-title"
      className="overflow-hidden rounded-xl border border-blue-500/20 bg-gradient-to-br from-blue-500/10 via-transparent to-violet-500/5 p-5 md:p-6"
    >
      <div className="flex flex-col gap-4">
        <div>
          <h2
            id="hire-title"
            className="text-lg font-semibold tracking-tight md:text-xl"
          >
            Looking for a remote intern?
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            I&apos;m looking for a remote internship in full-stack web or Android
            development. Email me at{" "}
            <a
              href="mailto:faizancurious@gmail.com"
              className="underline underline-offset-4 hover:text-foreground"
            >
              faizancurious@gmail.com
            </a>
            .
          </p>
        </div>
        <WhatsAppButton />
        <Separator className="bg-border/60" />
        <div>
          <p className="text-sm font-medium">Or leave your email</p>
          <p className="mb-3 text-xs text-muted-foreground">
            I&apos;ll get back to you as soon as I can.
          </p>
          <EmailForm />
        </div>
      </div>
    </section>
  );
}
