import { StyleSheet, Text } from "react-native";
import { getTagPillColors } from "../../constants/tagPillColors";
import { netnet } from "../../constants/netnetTheme";
import { netnetFonts, netnetType } from "../../constants/netnetFonts";
import type { PersonTag, Tag } from "../../types/post";
import { parseInlineBody } from "../../utils/inlineTags";
import { tagFromSlashLabel } from "../../utils/postTags";

type Props = {
  body: string;
  personTags?: PersonTag[];
  onTagPress: (tag: Tag) => void;
  onPersonPress?: (person: PersonTag) => void;
  variant?: "caption" | "centered";
  onDark?: boolean;
};

export function InlineBodyText({
  body,
  personTags = [],
  onTagPress,
  onPersonPress,
  variant = "caption",
  onDark = false,
}: Props) {
  const segments = parseInlineBody(body);
  const isCentered = variant === "centered";

  return (
    <Text style={[styles.wrap, isCentered && styles.wrapCentered]}>
      {segments.map((seg, i) => {
        if (seg.type === "text") {
          if (!seg.value) return null;
          return (
            <Text
              key={`t-${i}`}
              style={[
                isCentered ? styles.centeredText : styles.bodyText,
                onDark && styles.textOnDark,
              ]}
            >
              {seg.value}
            </Text>
          );
        }
        if (seg.type === "pill") {
          const tag = tagFromSlashLabel(seg.value);
          const tone = getTagPillColors(tag.label);
          return (
            <Text
              key={`tag-${i}`}
              style={[
                isCentered ? styles.centeredPill : styles.pill,
                {
                  backgroundColor: tone.bg,
                  color: tone.fg,
                  borderColor: onDark
                    ? "rgba(255,255,255,0.25)"
                    : netnet.border,
                },
              ]}
              onPress={() => onTagPress(tag)}
            >
              {tag.label}
            </Text>
          );
        }
        return null;
      })}
    </Text>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 2,
  },
  wrapCentered: {
    justifyContent: "center",
    textAlign: "center",
    lineHeight: 32,
  },
  bodyText: {
    ...netnetType.body,
    color: netnet.body,
  },
  centeredText: {
    ...netnetType.centeredPost,
    color: netnet.text,
  },
  textOnDark: {
    color: netnet.postCanvasText,
  },
  pill: {
    ...netnetType.pill,
    borderRadius: netnet.radii.pill,
    borderWidth: netnet.borderWidth,
    paddingHorizontal: 9,
    paddingVertical: 2,
    overflow: "hidden",
  },
  centeredPill: {
    ...netnetType.pillLarge,
    borderRadius: netnet.radii.pill,
    borderWidth: netnet.borderWidth,
    paddingHorizontal: 9,
    paddingVertical: 2,
    overflow: "hidden",
  },
});
