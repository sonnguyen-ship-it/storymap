/** Location names — used for category inference */
const LOCATION_SLUG_KEYS = new Set([
  "thảo điền",
  "cầu giấy",
  "đà nẵng",
  "hà nội",
  "tp.hcm",
  "tp hcm",
  "bình dương",
  "hải phòng",
]);

export function tagSlugKey(label: string): string {
  return label
    .trim()
    .toLowerCase()
    .replace(/-/g, " ")
    .replace(/\s+/g, " ");
}

export function isLocationSlug(label: string): boolean {
  const key = tagSlugKey(label);
  return (
    LOCATION_SLUG_KEYS.has(key) ||
    key.includes("giấy") ||
    key.includes("nẵng") ||
    key.includes("hà nội")
  );
}

function normalizeSpaces(raw: string): string {
  return raw.replace(/-/g, " ").replace(/\s+/g, " ").trim();
}

export function isMultiWordTag(label: string): boolean {
  return normalizeSpaces(label).includes(" ");
}

/** Strip punctuation glued to slash tokens (e.g. `/LCL,` → `LCL`). */
export function sanitizeExtractedTag(raw: string): string {
  const strip = (s: string) => s.replace(/^[,;:!?.—]+|[,;:!?.—]+$/g, "");
  return raw
    .split(/\s+/)
    .map(strip)
    .filter(Boolean)
    .join(" ")
    .trim();
}

/** How a tag is stored in post body after commit. */
export function formatStoredTag(raw: string): string {
  const trimmed = raw.trim().replace(/\//g, "").slice(0, 48);
  const spaced = normalizeSpaces(trimmed);
  if (isMultiWordTag(spaced)) {
    return spaced;
  }
  return trimmed;
}

/** Pill / badge label (no leading slash). */
export function displayTagLabel(raw: string): string {
  const trimmed = raw.trim();
  if (isMultiWordTag(trimmed)) {
    return normalizeSpaces(trimmed);
  }
  return trimmed;
}
