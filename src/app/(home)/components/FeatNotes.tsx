import { PostGrid } from "~/components/post-card";
import { getPublishedPosts } from "~/lib/posts";

const LATEST_COUNT = 4;

export default function FeatNotes() {
  return <PostGrid posts={getPublishedPosts().slice(0, LATEST_COUNT)} />;
}
