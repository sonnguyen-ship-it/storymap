import type { PersonTag, Tag } from "../types/post";

export type TextSegment = { kind: "text"; value: string };
export type TagSegment = { kind: "tag"; tag: Tag };
export type PersonSegment = { kind: "person"; person: PersonTag };

export type BodySegment = TextSegment | TagSegment | PersonSegment;

export function buildInlineSegments(
  body: string,
  tags: Tag[],
  personTags: PersonTag[],
): BodySegment[] {
  const markers: {
    position: number;
    kind: "tag" | "person";
    tag?: Tag;
    person?: PersonTag;
  }[] = [
    ...tags.map((tag) => ({ position: tag.position, kind: "tag" as const, tag })),
    ...personTags.map((person) => ({
      position: person.position,
      kind: "person" as const,
      person,
    })),
  ].sort((a, b) => a.position - b.position);

  const segments: BodySegment[] = [];
  let cursor = 0;

  for (const m of markers) {
    if (m.position > cursor) {
      segments.push({ kind: "text", value: body.slice(cursor, m.position) });
    }
    if (m.kind === "tag" && m.tag) {
      segments.push({ kind: "tag", tag: m.tag });
      cursor = m.position;
    } else if (m.kind === "person" && m.person) {
      segments.push({ kind: "person", person: m.person });
      cursor = m.position;
    }
  }

  if (cursor < body.length) {
    segments.push({ kind: "text", value: body.slice(cursor) });
  }

  return segments;
}
