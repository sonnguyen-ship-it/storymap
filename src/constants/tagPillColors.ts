import { normalizeTag } from "../utils/inlineTags";

/** Risograph-style light neutrals — pink, sage, butter, blush (no corporate blue) */
export const TAG_PILL_PALETTE = [
  { bg: "#F2DEDE", fg: "#141414" },
  { bg: "#DDE8DD", fg: "#141414" },
  { bg: "#EDE6CF", fg: "#141414" },
  { bg: "#F0E0DC", fg: "#141414" },
  { bg: "#E8E4DE", fg: "#141414" },
  { bg: "#E4EDDF", fg: "#141414" },
  { bg: "#EDE0E8", fg: "#141414" },
  { bg: "#F2E8D5", fg: "#141414" },
  { bg: "#E0E4ED", fg: "#141414" },
  { bg: "#EBE6DA", fg: "#141414" },
] as const;

export type TagPillColors = (typeof TAG_PILL_PALETTE)[number];

export function getTagPillColors(tag: string): TagPillColors {
  const key = normalizeTag(tag);
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash + key.charCodeAt(i) * (i + 1)) % 2147483647;
  }
  return TAG_PILL_PALETTE[hash % TAG_PILL_PALETTE.length]!;
}
