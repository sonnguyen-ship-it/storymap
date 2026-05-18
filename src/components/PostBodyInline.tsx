import { Pressable, StyleSheet, Text, View } from "react-native";
import { getTagPillColors } from "../constants/tagPillColors";
import { border, colors, radii, type } from "../constants/theme";
import { parseInlineBody } from "../utils/inlineTags";
import { tagFromSlashLabel } from "../utils/postTags";
import type { PostLabel } from "../types/feed";

type Props = {
  body: string;
  label?: PostLabel;
  onTagPress?: (tag: string) => void;
  /** Compose preview only — draft `/…` at end while typing */
  pendingStart?: number | null;
  /** Caption on dark overlay (immersive feed) */
  lightText?: boolean;
};

export function PostBodyInline({
  body,
  onTagPress,
  pendingStart,
  lightText,
}: Props) {
  const segments = parseInlineBody(
    body,
    pendingStart !== undefined ? { pendingStart } : undefined,
  );

  return (
    <View style={styles.wrap}>
      {segments.map((seg, i) => {
        if (seg.type === "text") {
          if (!seg.value) return null;
          return (
            <Text
              key={i}
              style={[styles.text, lightText && styles.textLight]}
            >
              {seg.value}
            </Text>
          );
        }

        if (seg.type === "pending") {
          return (
            <View key={i} style={styles.pendingPill}>
              <Text style={styles.pendingText}>{seg.value}</Text>
            </View>
          );
        }

        const tag = tagFromSlashLabel(seg.value);
        const tone = getTagPillColors(tag.label);
        const pillContent = (
          <Text style={[styles.pillText, { color: tone.fg }]}>{tag.label}</Text>
        );
        const pillStyle = [
          styles.pill,
          { backgroundColor: tone.bg, borderColor: colors.border },
        ];

        if (onTagPress) {
          return (
            <Pressable
              key={i}
              style={({ pressed }) => [
                ...pillStyle,
                pressed && styles.pillPressed,
              ]}
              onPress={() => onTagPress(seg.value)}
              accessibilityRole="button"
              accessibilityLabel={`View posts tagged ${seg.value}`}
            >
              {pillContent}
            </Pressable>
          );
        }

        return (
          <View key={i} style={pillStyle}>
            {pillContent}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 5,
  },
  text: {
    ...type.body,
    color: colors.bodyText,
  },
  textLight: {
    color: colors.surface,
  },
  pill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
    marginVertical: 1,
    borderWidth: border.width,
  },
  pillPressed: {
    opacity: 0.72,
  },
  pillText: {
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 0,
  },
  pendingPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
    marginVertical: 1,
    borderWidth: border.width,
    borderColor: colors.red,
    borderStyle: "dashed",
    backgroundColor: "#FFF8E6",
  },
  pendingText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.ink,
  },
});
