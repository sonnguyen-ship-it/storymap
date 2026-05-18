import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { copy } from "../constants/copy";
import { getTagPillColors } from "../constants/tagPillColors";
import { border, colors, radii } from "../constants/theme";

type Props = {
  tag: string;
  count: number;
  onBack: () => void;
};

export function TagFeedHeader({ tag, count, onBack }: Props) {
  const tone = getTagPillColors(tag);

  return (
    <View style={styles.row}>
      <Pressable style={styles.back} onPress={onBack} hitSlop={12}>
        <Ionicons name="chevron-back" size={24} color={colors.ink} />
      </Pressable>
      <View style={styles.center}>
        <View
          style={[
            styles.pill,
            { backgroundColor: tone.bg, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.pillText, { color: tone.fg }]}>{tag}</Text>
        </View>
        <Text style={styles.count}>
          {count === 1 ? copy.feed.postCountOne : copy.feed.tagPosts(count)}
        </Text>
      </View>
      <View style={styles.back} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 10,
    backgroundColor: colors.surface,
    borderBottomWidth: border.width,
    borderBottomColor: colors.border,
  },
  back: {
    width: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  center: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radii.pill,
    borderWidth: border.width,
  },
  pillText: {
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  count: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    color: colors.inkMuted,
  },
});
