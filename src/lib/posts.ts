import { notes, type Note } from "#site/content";

export function sortPostsByDate(posts: Array<Note>) {
  return [...posts].sort((a, b) => {
    if (a.date > b.date) return -1;
    if (a.date < b.date) return 1;
    return 0;
  });
}

export function getPublishedPosts() {
  return sortPostsByDate(notes.filter((post) => post.published));
}

export function getPostsAboutProject(projectSlug: string) {
  return getPublishedPosts().filter(({ projects }) =>
    projects.includes(projectSlug)
  );
}

export function formatPostDate(date: string) {
  return new Date(date).toLocaleDateString("en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
