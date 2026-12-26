import AboutMe from "~/app/(home)/components/aboutme";
import Connect from "~/app/(home)/components/connect";
import Profile from "~/app/(home)/components/Profile";
import SectionSeparator from "~/components/separator";
import MainSkills from "./components/mainskills";
import Pinnedprojects from "./components/pinnedprojects";
import FeatNotes from "./components/FeatNotes";
import { getPublishedPosts } from "~/lib/posts";
import Experience from "./components/experience";
import Education from "./components/education";
import { SocialLinks } from "~/components/social-links";
import { pageMetadata, siteConfig } from "~/lib/site";

export const metadata = pageMetadata({
  title: siteConfig.title,
  description: siteConfig.description,
  path: "/",
});

export default function Home() {
  const basicInfo =
    "I build web apps with Next.js, TypeScript and PostgreSQL, and Android apps with Kotlin and Jetpack Compose. At KashmirVistas I work on an ecommerce platform, including Stripe payments, orders and inventory. On my own I built Unilink, a live link-in-bio app, and HabitQuest, an Android habit tracker.";

  const aboutMe1 =
    "I'm a B.Tech student at NIT Srinagar, and I build software alongside my degree. I like working on the whole product: login, database, payments, analytics and the screens people use.";

  const aboutMe2 =
    "I've also worked on two team projects. SnapSense is a desktop app that answers questions about your screenshots, and Curtain AI helps AI support agents make decisions. Away from the screen, I'm designing my own keyboard in KiCad.";

  const hasPosts = getPublishedPosts().length > 0;

  return (
    <main className="flex flex-col gap-8 md:gap-10">
      <Profile />
      <AboutMe text={basicInfo} />
      <Connect />
      <SectionSeparator title="ABOUT ME" heading />
      <section>
        <div className="flex flex-col gap-3">
          <AboutMe text={aboutMe1} />
          <AboutMe text={aboutMe2} />
        </div>
      </section>
      <MainSkills />
      <SectionSeparator title="EDUCATION" heading />
      <section>
        <Education />
      </section>
      <SectionSeparator title="EXPERIENCE" heading />
      <section>
        <Experience />
      </section>
      <SectionSeparator title="PROJECTS" link="/projects" heading />
      <section>
        <Pinnedprojects />
      </section>
      {hasPosts && (
        <>
          <SectionSeparator title="BLOG" link="/notes" heading />
          <section>
            <FeatNotes />
          </section>
        </>
      )}
      <SectionSeparator title="FIND ME ONLINE" heading />
      <section>
        <SocialLinks />
      </section>
    </main>
  );
}
