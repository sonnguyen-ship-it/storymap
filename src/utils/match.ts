import type { CurrentUser, FeedPost } from "../types/feed";
import { extractInlineTags } from "./inlineTags";

export function postMatchesCompany(post: FeedPost, user: CurrentUser): boolean {
  if (post.label !== "vendor" && post.label !== "offering") {
    return false;
  }
  const tags = post.tags.length > 0 ? post.tags : extractInlineTags(post.body);
  return tags.some(
    (tag) => tag.toLowerCase() === user.companyCategory.toLowerCase(),
  );
}
