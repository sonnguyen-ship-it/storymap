import { extractInlineTags, normalizeTag } from "./inlineTags";
import type { FeedPost } from "../types/feed";

export function postHasTag(post: FeedPost, tag: string): boolean {
  const needle = normalizeTag(tag);
  if (!needle) return false;

  const pool = [
    ...post.tags,
    ...extractInlineTags(post.body),
    ...(post.caption ? extractInlineTags(post.caption) : []),
  ];

  return pool.some((t) => normalizeTag(t) === needle);
}

export function filterPostsByTag(posts: FeedPost[], tag: string): FeedPost[] {
  return posts.filter((p) => postHasTag(p, tag));
}

/** Post must contain every selected tag (AND). */
export function filterPostsByTags(posts: FeedPost[], tags: string[]): FeedPost[] {
  if (tags.length === 0) return posts;
  return posts.filter((p) => tags.every((tag) => postHasTag(p, tag)));
}
