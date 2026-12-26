import AboutMe from "~/app/(home)/components/aboutme";
import Connect from "~/app/(home)/components/connect";
import Profile from "~/app/(home)/components/Profile";
import SectionSeparator from "~/components/separator";
import MainSkills from "./components/mainskills";
import Pinnedprojects from "./components/pinnedprojects";
import Socials from "./components/socials";
import FeatNotes from "./components/FeatNotes";
import { sortPostsByDate } from "~/lib/posts";
import { notes } from "#site/content";
import Experience from "./components/experience";
import Education from "./components/education";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mohammad Faizan | Portfolio, Projects, Notes, and More",
  description: "Welcome to Mohammad Faizan's portfolio. Explore projects, notes, experience, and ways to connect. Web developer, designer, and creator.",
  openGraph: {
    title: "Mohammad Faizan | Portfolio, Projects, Notes, and More",
    description: "Welcome to Mohammad Faizan's portfolio. Explore projects, notes, experience, and ways to connect. Web developer, designer, and creator.",
    url: "https://mohammadfaizan.com/",
    siteName: "Mohammad Faizan Portfolio",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mohammad Faizan | Portfolio, Projects, Notes, and More",
    description: "Welcome to Mohammad Faizan's portfolio. Explore projects, notes, experience, and ways to connect. Web developer, designer, and creator.",
  },
  alternates: {
    canonical: "https://mohammadfaizan.com/",
  },
};

export default function Home() {
  const basicInfo =
    "I build web apps with Next.js, TypeScript and PostgreSQL, and Android apps with Kotlin and Jetpack Compose. At KashmirVistas I work on an ecommerce platform, including Stripe payments, orders and inventory. On my own I built Unilink, a live link-in-bio app, and HabitQuest, an Android habit tracker.";

  const aboutMe1 =
    "I'm a B.Tech student at NIT Srinagar, and I build software alongside my degree. I like working on the whole product: login, database, payments, analytics and the screens people use.";

  const aboutMe2 =
    "I've also worked on two team projects. SnapSense is a desktop app that answers questions about your screenshots, and Curtain AI helps AI support agents make decisions. Away from the screen, I'm designing my own keyboard in KiCad.";

  const featNotes = sortPostsByDate(notes.filter((post) => post.featured));

  return (
    <main className="flex flex-col gap-8 md:gap-10">
      <Profile />
      <AboutMe text={basicInfo} />
      <Connect />
      <SectionSeparator title="ABOUT ME" />
      <section>
        <div className="flex flex-col gap-3">
          <AboutMe text={aboutMe1} />
          <AboutMe text={aboutMe2} />
        </div>
      </section>
      <MainSkills />
      <SectionSeparator title="EDUCATION" />
      <section>
        <Education />
      </section>
      <SectionSeparator title="EXPERIENCE" />
      <section>
        <Experience />
      </section>
      <SectionSeparator title="PROJECTS" link="/projects" />
      <section>
        <Pinnedprojects />
      </section>
      {featNotes.length > 0 && (
        <>
          <SectionSeparator title="NOTES" link="/notes" />
          <section>
            <FeatNotes />
          </section>
        </>
      )}
      <SectionSeparator title="FIND ME AROUND GLOBE" />
      <section>
        <Socials />
      </section>
    </main>
  );
}
