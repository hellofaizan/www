interface ProjectSection {
  title: string;
  text?: string;
  items?: string[];
  /** Numbers the items, for steps that go in order. */
  ordered?: boolean;
}

export interface ProjectPage {
  metaTitle: string;
  metaDescription: string;
  /** schema.org type of the app itself. */
  appType: "WebApplication" | "MobileApplication" | "SoftwareApplication";
  appCategory: string;
  operatingSystem: string;
  /** The first lines of the page: what it is, and who made it. */
  intro: string;
  facts: Array<{ label: string; value: string }>;
  sections: ProjectSection[];
  /** "How I built it", where it should say more than the project card does. */
  built?: string[];
  /** Day this page's text last changed, for the sitemap. */
  updated: string;
}

/** Text for /projects/<slug>, keyed by the slug in portfolio.ts. */
export const projectPages: Record<string, ProjectPage> = {
  unilink: {
    metaTitle: "Unilink, a link-in-bio app in Next.js | Mohammad Faizan",
    metaDescription:
      "Unilink is a link-in-bio app built by Mohammad Faizan: one public page for all your links, with visit and click analytics. Next.js, Prisma and PostgreSQL.",
    appType: "WebApplication",
    appCategory: "WebApplication",
    operatingSystem: "Any, in a web browser",
    intro:
      "Unilink is a **link-in-bio app**: one public page with all your links, and a dashboard that shows who visits and what they click. I built it on my own with Next.js, TypeScript, Prisma and PostgreSQL.",
    facts: [
      { label: "Made by", value: "Mohammad Faizan" },
      { label: "Type", value: "Web app" },
      { label: "Status", value: "Live, with public source code" },
      { label: "Built with", value: "Next.js 16, React 19, TypeScript, Prisma, PostgreSQL" },
    ],
    sections: [
      {
        title: "What you can do with it",
        items: [
          "Sign up with Google, or with an email and password.",
          "Add links and social profiles, and drag them into the order you want.",
          "See visits for the last 30 days, with countries, devices and where people came from.",
          "See how many clicks each link gets.",
        ],
      },
      {
        title: "Good to know",
        text: "The paid plan in the app is only a design for now, and payments don't work yet.",
      },
    ],
    updated: "2027-01-01",
  },
  habitquest: {
    metaTitle: "HabitQuest, an Android habit tracker in Kotlin | Mohammad Faizan",
    metaDescription:
      "HabitQuest is an open source Android habit tracker by Mohammad Faizan, with streaks, reminders, charts and home screen widgets. Kotlin and Jetpack Compose.",
    appType: "MobileApplication",
    appCategory: "LifestyleApplication",
    operatingSystem: "Android 7.0 and later",
    intro:
      "HabitQuest is an **Android habit tracker** I built with Kotlin and Jetpack Compose. It keeps your streaks, reminds you on the days you pick, and draws the last 182 days as a graph like the one on a GitHub profile.",
    facts: [
      { label: "Made by", value: "Mohammad Faizan" },
      { label: "Type", value: "Android app" },
      { label: "Runs on", value: "Android 7.0 and later" },
      { label: "Built with", value: "Kotlin, Jetpack Compose, Room, WorkManager, Glance" },
    ],
    sections: [
      {
        title: "What you can do with it",
        items: [
          "Set a daily target for each habit, and see your current and longest streaks.",
          "Get reminders on chosen weekdays, and complete the habit from the notification.",
          "Put a habit's graph on your home screen with a widget.",
          "Use a streak freeze for a day you have to skip.",
          "Back up and restore your habits as a JSON file, or export them to CSV.",
        ],
      },
      {
        title: "How to try it",
        text: "The source code is on GitHub. Open it in Android Studio and run it on a phone or an emulator.",
      },
    ],
    updated: "2027-01-01",
  },
  "playlist-trimmer": {
    metaTitle: "Playlist Trimmer: remove videos from a YouTube playlist",
    metaDescription:
      "Playlist Trimmer, by Mohammad Faizan, lets you remove and reorder videos in any public YouTube playlist, then watch or share your version. No account needed.",
    appType: "WebApplication",
    appCategory: "EducationalApplication",
    operatingSystem: "Any, in a web browser",
    intro:
      "Playlist Trimmer is a web app that **removes the videos you don't need from a YouTube playlist** and turns the rest into a link you can watch or share. I built it for studying, because long playlists often have videos that aren't in the syllabus.",
    facts: [
      { label: "Made by", value: "Mohammad Faizan" },
      { label: "Type", value: "Web app, no account needed" },
      { label: "Status", value: "Live, with public source code" },
      { label: "Built with", value: "Next.js 16, React 19, TypeScript, Tailwind CSS, dnd-kit" },
    ],
    sections: [
      {
        title: "How to remove videos from a playlist you don't own",
        text: "YouTube doesn't let you edit someone else's playlist, but you can make your own trimmed version of it:",
        ordered: true,
        items: [
          "Copy the link of a public or unlisted YouTube playlist and paste it into Playlist Trimmer.",
          "Delete the videos you don't need, and drag the others into the order you want. You can restore a deleted video at any time.",
          "Press Watch playlist on YouTube to play only the videos you kept, or copy the share link to save it or send it to someone.",
        ],
      },
      {
        title: "Good to know",
        items: [
          "Private playlists can't be loaded.",
          "YouTube plays up to 50 videos at a time from a trimmed playlist.",
          "It reads YouTube's public playlist page and not the official API, so a change on YouTube can break it until I update it.",
          "It isn't affiliated with YouTube or Google.",
        ],
      },
    ],
    built: [
      "Every edit lives **inside the URL**: the playlist, the deleted videos and the new order. There's no account, no database and no YouTube API key.",
      "A **Next.js route handler** reads the public playlist page, and keeps loading more videos when a playlist has over 100.",
      "Only the part of the order that changed is saved, so moving one video adds about **12 characters** to the link.",
      "Drag and drop uses **dnd-kit**, and works with a mouse, touch or the keyboard.",
    ],
    updated: "2027-01-01",
  },
  "curtain-ai": {
    metaTitle: "Curtain AI, decisions for AI support agents | Mohammad Faizan",
    metaDescription:
      "Curtain AI is a team project that helps AI support agents decide what to do. Mohammad Faizan worked on its MCP support, connection controls and first deployment.",
    appType: "WebApplication",
    appCategory: "BusinessApplication",
    operatingSystem: "Any, in a web browser",
    intro:
      "Curtain AI **helps AI support agents decide what to do**. A company describes its rules, like when to refund and when to pass a customer to a person, and an agent asks Curtain AI which rule fits. It's a team project, and I worked on part of it.",
    facts: [
      { label: "Made by", value: "A team, including Mohammad Faizan" },
      { label: "Type", value: "Web app and API" },
      { label: "Status", value: "Live, with public source code" },
      { label: "Built with", value: "TypeScript, Node.js, Express, Supabase, pgvector, OpenAI, MCP" },
    ],
    sections: [
      {
        title: "My part",
        items: [
          "Support for MCP, a standard way for AI agents to connect to tools.",
          "The buttons that manage those connections.",
          "Work on the first deployment.",
        ],
      },
    ],
    updated: "2027-01-01",
  },
  snapsense: {
    metaTitle: "SnapSense, ask AI about your screenshots | Mohammad Faizan",
    metaDescription:
      "SnapSense is a desktop app that answers questions about your screenshots, on Windows, Linux and macOS. A team project that Mohammad Faizan worked on.",
    appType: "SoftwareApplication",
    appCategory: "UtilitiesApplication",
    operatingSystem: "Windows, Linux, macOS",
    intro:
      "SnapSense is a **desktop app that answers questions about your screenshots**. You select a part of the screen, and you can ask about an error message, a chart or a piece of code. It's a team project, and I worked on part of it.",
    facts: [
      { label: "Made by", value: "A team, including Mohammad Faizan" },
      { label: "Type", value: "Desktop app" },
      { label: "Runs on", value: "Windows, Linux and Macs with Apple silicon" },
      { label: "Built with", value: "Electron, JavaScript, Groq and OpenAI APIs" },
    ],
    sections: [
      {
        title: "What you can do with it",
        items: [
          "Select any part of the screen with a keyboard shortcut and ask about it.",
          "Copy the text out of a screenshot.",
          "Add another screenshot to the same conversation.",
        ],
      },
      {
        title: "My part",
        items: [
          "Support for OpenAI models, next to the Groq models it already used.",
          "Follow-up captures, so you can add another screenshot to the same conversation.",
          "The Windows, Linux and macOS builds.",
          "The landing page.",
        ],
      },
    ],
    updated: "2027-01-01",
  },
};
