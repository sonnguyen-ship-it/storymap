import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { copy } from "../constants/copy";
import { border, colors, radii, type } from "../constants/theme";
import type { FeedGroup } from "../types/feed";

type Props = {
  groups: FeedGroup[];
  selectedId: string;
  onSelect: (group: FeedGroup) => void;
};

export function GroupPicker({ groups, selectedId, onSelect }: Props) {
  const selected = groups.find((g) => g.id === selectedId) ?? groups[0];

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{copy.compose.group}</Text>
      <View style={styles.list}>
        {groups.map((g) => {
          const active = g.id === selected?.id;
          return (
            <Pressable
              key={g.id}
              style={[styles.option, active && styles.optionActive]}
              onPress={() => onSelect(g)}
            >
              <Ionicons
                name={g.icon}
                size={18}
                color={active ? colors.surface : colors.inkMuted}
              />
              <Text style={[styles.optionText, active && styles.optionTextActive]}>
                {g.name}
              </Text>
              {active ? (
                <Ionicons name="checkmark" size={18} color={colors.surface} />
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 16,
  },
  label: {
    ...type.micro,
    color: colors.inkMuted,
    marginBottom: 8,
  },
  list: {
    gap: 8,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: radii.md,
    borderWidth: border.width,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  optionActive: {
    borderColor: colors.border,
    backgroundColor: colors.ink,
  },
  optionText: {
    flex: 1,
    fontSize: 14,
    color: colors.ink,
  },
  optionTextActive: {
    fontWeight: "600",
    color: colors.surface,
  },
});
