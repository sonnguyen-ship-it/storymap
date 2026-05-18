/** Slash-tags in post body: `/Logistics`, `/Cầu Giấy`, `/Import export` */

import { formatStoredTag, sanitizeExtractedTag, tagSlugKey } from "./tagSlug";

const TITLE_WORD =
  /[A-ZÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ][A-Za-zà-ỹ0-9.]*/;

/** Tag chars — no commas (avoids `/LCL, chứng` swallowing prose) */
const TAG_TOKEN = String.raw`[^\s/,;:!?—]+`;

/** Title-Case multi-word (places) or single token */
const INLINE_TAG_RE = new RegExp(
  `/((?:${TITLE_WORD.source})(?:\\s+${TITLE_WORD.source}){1,2}|${TAG_TOKEN})(?=\\s|$|[.,!?;:—])`,
  "g",
);

const COMMITTED_TAG_END_RE =
  new RegExp(
    `/((?:${TITLE_WORD.source})(?:\\s+${TITLE_WORD.source}){1,2}|${TAG_TOKEN})\\s$`,
  );

export function normalizeTag(tag: string): string {
  return tagSlugKey(tag);
}

export type PendingSlashTag = {
  start: number;
  query: string;
  token: string;
};

export type BodySegment =
  | { type: "text"; value: string }
  | { type: "pill"; value: string }
  | { type: "pending"; value: string };

export function getPendingSlashTag(
  text: string,
  draftStart?: number | null,
): PendingSlashTag | null {
  if (draftStart == null || draftStart < 0 || draftStart >= text.length) {
    return null;
  }
  if (text[draftStart] !== "/") return null;

  const query = text.slice(draftStart + 1);
  return {
    start: draftStart,
    query,
    token: text.slice(draftStart),
  };
}

export function hasCommittedTagAtEnd(text: string): boolean {
  return COMMITTED_TAG_END_RE.test(text);
}

export function getCommittedText(
  text: string,
  draftStart?: number | null,
): string {
  const pending = getPendingSlashTag(text, draftStart);
  return pending ? text.slice(0, pending.start) : text;
}

export function commitSlashTag(
  text: string,
  pendingStart: number,
  tag: string,
): string {
  const slug = formatStoredTag(tag);
  const before = text.slice(0, pendingStart);
  const needsSpace =
    before.length > 0 && !before.endsWith(" ") && !before.endsWith("\n");
  return `${before}${needsSpace ? " " : ""}/${slug} `;
}

export function suggestTagsForQuery(
  query: string,
  available: readonly string[],
): string[] {
  const compact = query.trim().toLowerCase().replace(/[-\s]+/g, "");
  if (!compact) return [...available];
  return available
    .filter((tag) => {
      const t = tag.toLowerCase().replace(/[-\s]+/g, "");
      return t.includes(compact) || compact.includes(t) || t.startsWith(compact);
    })
    .slice(0, 6);
}

function parseCommittedBody(body: string): BodySegment[] {
  if (!body) return [];

  const segments: BodySegment[] = [];
  let lastIndex = 0;
  const re = new RegExp(INLINE_TAG_RE.source, "g");
  let match: RegExpExecArray | null;

  while ((match = re.exec(body)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: "text", value: body.slice(lastIndex, match.index) });
    }
    segments.push({ type: "pill", value: sanitizeExtractedTag(match[1]) });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < body.length) {
    segments.push({ type: "text", value: body.slice(lastIndex) });
  }

  return segments;
}

export function parseInlineBody(
  body: string,
  options?: { pendingStart?: number | null },
): BodySegment[] {
  if (!body) return [];

  const pendingStart = options?.pendingStart;
  const committedEnd = pendingStart != null ? pendingStart : body.length;

  const segments = parseCommittedBody(body.slice(0, committedEnd));

  if (pendingStart != null && pendingStart < body.length) {
    segments.push({ type: "pending", value: body.slice(pendingStart) });
  }

  return segments.length > 0 ? segments : [{ type: "text", value: body }];
}

export function extractInlineTags(
  body: string,
  draftStart?: number | null,
): string[] {
  const committed = getCommittedText(body, draftStart);
  const tags: string[] = [];
  const re = new RegExp(INLINE_TAG_RE.source, "g");
  let match: RegExpExecArray | null;
  while ((match = re.exec(committed)) !== null) {
    const t = sanitizeExtractedTag(match[1]);
    if (t && !tags.some((x) => tagSlugKey(x) === tagSlugKey(t))) {
      tags.push(t);
    }
  }
  return tags;
}

export function insertInlineTag(body: string, tag: string): string {
  const slug = formatStoredTag(tag);
  const token = `/${slug}`;
  if (!body.trim()) return `${token} `;
  const needsSpace = !body.endsWith(" ") && !body.endsWith("\n");
  return `${body}${needsSpace ? " " : ""}${token} `;
}

export function countInlineTags(
  body: string,
  draftStart?: number | null,
): number {
  return extractInlineTags(body, draftStart).length;
}

export function hasUncommittedSlashDraft(text: string): boolean {
  if (hasCommittedTagAtEnd(text)) return false;
  const m = text.match(/\/([\s\S]*)$/);
  if (!m) return false;
  const after = m[1];
  if (/^[^\s/]+\s+\S/.test(after)) return false;
  return true;
}
