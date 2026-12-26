import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "~/components/json-ld";
import SectionSeparator from "~/components/separator";
import { SocialLinks } from "~/components/social-links";
import { pageMetadata } from "~/lib/site";
import { aboutPageData } from "~/lib/structured-data";

export const metadata = pageMetadata({
  title: "About Mohammad Faizan | Developer from Kashmir, NIT Srinagar",
  description:
    "Mohammad Faizan is a full-stack and Android developer from Kashmir, India, and a B.Tech student at NIT Srinagar. Open to remote internships.",
  path: "/about",
});

const facts = [
  { label: "Work", value: "Full-stack web and Android development" },
  { label: "Studies", value: "B.Tech at NIT Srinagar" },
  { label: "Based in", value: "Kashmir, India" },
  { label: "Looking for", value: "Remote internships" },
];

const linkClass = "underline decoration-dashed underline-offset-4 hover:text-blue-500";

export default function AboutPage() {
  return (
    <main className="flex flex-col gap-8 md:gap-10">
      <JsonLd data={aboutPageData} />
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <Image
          src="/hellofaizan.png"
          alt="Mohammad Faizan, full-stack and Android developer"
          width={112}
          height={112}
          priority
          className="h-24 w-24 rounded-2xl ring-1 ring-border/60 md:h-28 md:w-28"
        />
        <div>
          <h1 className="text-balance text-2xl font-bold tracking-tight md:text-4xl">
            About Mohammad Faizan
          </h1>
          <p className="mt-1 text-muted-foreground">
            Full-stack and Android developer from Kashmir, India
          </p>
        </div>
      </div>

      <section className="flex flex-col gap-3 text-sm dark:text-[rgb(192,192,192)] md:text-base">
        <p>
          I&apos;m a B.Tech student at NIT Srinagar, and I build software
          alongside my degree. I like working on the whole product: login,
          database, payments, analytics and the screens people use.
        </p>
        <p>
          I build web apps with Next.js, TypeScript and PostgreSQL, and Android
          apps with Kotlin and Jetpack Compose. At KashmirVistas I work on an
          ecommerce platform, including Stripe payments, orders and inventory.
        </p>
        <p>
          On my own I built{" "}
          <a href="https://unilink.mohammadfaizan.com" className={linkClass}>
            Unilink
          </a>
          , a live link-in-bio app, and{" "}
          <a href="https://github.com/hellofaizan/HabitQuest" className={linkClass}>
            HabitQuest
          </a>
          , an Android habit tracker. Away from the screen, I&apos;m designing my
          own keyboard in KiCad. You can see more on my{" "}
          <Link href="/projects" className={linkClass}>
            projects page
          </Link>{" "}
          and{" "}
          <Link href="/notes" className={linkClass}>
            blog
          </Link>
          .
        </p>
      </section>

      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {facts.map(({ label, value }) => (
          <div
            key={label}
            className="rounded-xl border border-border/80 bg-card/50 px-4 py-3 dark:bg-card/30"
          >
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 text-sm font-medium md:text-base">{value}</dd>
          </div>
        ))}
      </dl>

      <section className="flex flex-col gap-6">
        <SectionSeparator title="Find me online" heading />
        <SocialLinks />
      </section>

      <section className="flex flex-col gap-2 text-sm text-muted-foreground">
        <h2 className="font-semibold text-foreground">
          Looking for the cricketer?
        </h2>
        <p>
          A few cricketers share my name, and I&apos;m not one of them. You can
          find their profiles on ESPNcricinfo.
        </p>
      </section>
    </main>
  );
}
