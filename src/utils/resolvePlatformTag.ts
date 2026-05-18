import { AVAILABLE_TAGS } from "../constants/labels";
import { normalizeTag } from "./inlineTags";
import { formatTagSlug, isValidTagSlug } from "./platformTags";

/** Resolve clicked or typed tag to stored slug (catalog or custom) */
export function resolvePlatformTag(raw: string): string {
  const needle = normalizeTag(raw);
  const found = AVAILABLE_TAGS.find((t) => normalizeTag(t) === needle);
  if (found) return found;
  const slug = formatTagSlug(raw);
  return isValidTagSlug(slug) ? slug : raw.trim();
}
