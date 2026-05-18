import { AVAILABLE_TAGS } from "../constants/labels";
import { extractInlineTags, normalizeTag } from "./inlineTags";
import { formatStoredTag } from "./tagSlug";
import type { FeedPost } from "../types/feed";

const MIN_CUSTOM_TAG_LEN = 2;

/** Slug stored in posts — locations keep spaces; other tags use hyphens */
export function formatTagSlug(raw: string): string {
  return formatStoredTag(raw);
}

export function isValidTagSlug(slug: string): boolean {
  return slug.length >= MIN_CUSTOM_TAG_LEN;
}

export function mergeTagCatalog(
  ...lists: (readonly string[] | string[])[]
): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const list of lists) {
    for (const tag of list) {
      const key = normalizeTag(tag);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      out.push(tag);
    }
  }
  return out;
}

export function collectTagsFromPosts(posts: FeedPost[]): string[] {
  const extra: string[] = [];
  for (const post of posts) {
    extra.push(...post.tags);
    extra.push(...extractInlineTags(post.body));
    if (post.caption) extra.push(...extractInlineTags(post.caption));
  }
  return mergeTagCatalog(extra);
}

export function getDefaultTagCatalog(posts: FeedPost[]): string[] {
  return mergeTagCatalog(AVAILABLE_TAGS, collectTagsFromPosts(posts));
}

export type TagSuggestion =
  | { kind: "match"; tag: string }
  | { kind: "create"; tag: string; display: string };

export function buildTagSuggestions(
  query: string,
  catalog: readonly string[],
): TagSuggestion[] {
  const compact = query.trim().toLowerCase().replace(/[-\s]+/g, "");
  const matches =
    compact.length === 0
      ? [...catalog].slice(0, 8)
      : catalog
          .filter((tag) => {
            const t = tag.toLowerCase().replace(/[-\s]+/g, "");
            return (
              t.includes(compact) ||
              compact.includes(t) ||
              t.startsWith(compact)
            );
          })
          .slice(0, 6);

  const results: TagSuggestion[] = matches.map((tag) => ({
    kind: "match",
    tag,
  }));

  const slug = formatTagSlug(query);
  const slugKey = normalizeTag(slug);
  if (
    isValidTagSlug(slug) &&
    !catalog.some((t) => normalizeTag(t) === slugKey)
  ) {
    results.push({
      kind: "create",
      tag: slug,
      display: query.trim(),
    });
  }

  return results;
}

export function resolveTagLabel(raw: string, catalog: readonly string[]): string {
  const needle = normalizeTag(raw);
  const found = catalog.find((t) => normalizeTag(t) === needle);
  if (found) return found;
  const slug = formatTagSlug(raw);
  return isValidTagSlug(slug) ? slug : raw.trim();
}
