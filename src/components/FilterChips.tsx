import { Pressable, ScrollView, StyleSheet, Text } from "react-native";
import { FILTER_CHIPS } from "../constants/labels";
import { border, colors, radii } from "../constants/theme";
import type { PostLabel } from "../types/feed";

type Props = {
  active: PostLabel | "all";
  onChange: (key: PostLabel | "all") => void;
};

export function FilterChips({ active, onChange }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scroll}
      style={styles.wrap}
    >
      {FILTER_CHIPS.map((chip) => {
        const isActive = chip.key === active;
        return (
          <Pressable
            key={chip.key}
            onPress={() => onChange(chip.key)}
            style={[styles.chip, isActive && styles.chipActive]}
          >
            <Text
              numberOfLines={1}
              style={[styles.chipText, isActive && styles.chipTextActive]}
            >
              {chip.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderBottomWidth: border.width,
    borderBottomColor: colors.border,
    backgroundColor: colors.cream,
  },
  scroll: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    flexDirection: "row",
    flexWrap: "nowrap",
    alignItems: "center",
  },
  chip: {
    alignSelf: "flex-start",
    flexGrow: 0,
    flexShrink: 0,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.chipInactiveBg,
    borderWidth: border.width,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.chipActiveBg,
    borderColor: colors.chipActiveBorder,
  },
  chipText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.2,
    color: colors.chipInactiveText,
  },
  chipTextActive: {
    color: colors.chipActiveText,
  },
});
