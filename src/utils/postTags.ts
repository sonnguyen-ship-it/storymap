import type { Tag, TagCategory } from "../types/post";
import { extractInlineTags } from "./inlineTags";
import { resolvePlatformTag } from "./resolvePlatformTag";
import {
  displayTagLabel as formatDisplayLabel,
  isLocationSlug,
  tagSlugKey,
} from "./tagSlug";

const WORK = new Set([
  "oem",
  "lcl",
  "startup",
  "cafe",
  "import",
  "export",
]);

const INDUSTRY = new Set([
  "logistics",
  "furniture",
  "tech",
  "freight",
  "b2b",
]);

const SELL = new Set(["macbook", "pallet", "thanh lý", "thanh-lý"]);

export { tagSlugKey, formatDisplayLabel as displayTagLabel };

export function inferTagCategory(label: string): TagCategory {
  const key = tagSlugKey(label);
  if (isLocationSlug(label)) return "location";
  if (SELL.has(key)) return "sell";
  if (WORK.has(key)) return "work";
  if (INDUSTRY.has(key)) return "industry";
  if (key.includes("tech")) return "tech";
  return "find";
}

export function tagFromSlashLabel(label: string): Tag {
  const resolved = resolvePlatformTag(label);
  const category = inferTagCategory(resolved);
  return {
    label: formatDisplayLabel(resolved),
    category,
    position: 0,
  };
}

export function tagsFromBody(body: string): Tag[] {
  return extractInlineTags(body).map((label) => tagFromSlashLabel(label));
}

export function postHasTag(postBody: string, tagLabel: string): boolean {
  const needle = tagSlugKey(tagLabel);
  return extractInlineTags(postBody).some(
    (t) => tagSlugKey(resolvePlatformTag(t)) === needle,
  );
}
