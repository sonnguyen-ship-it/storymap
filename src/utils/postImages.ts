import type { FeedPost } from "../types/feed";

export function getPostImages(post: FeedPost): string[] {
  if (post.imageUrls?.length) return post.imageUrls;
  if (post.imageUrl) return [post.imageUrl];
  return [];
}
