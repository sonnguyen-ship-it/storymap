import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, type } from "../constants/theme";
import type { FeedGroup } from "../types/feed";

type Props = {
  groupName: string;
  groupIcon: FeedGroup["icon"];
  timeAgo: string;
};

export function GroupStrip({ groupName, groupIcon, timeAgo }: Props) {
  return (
    <View style={styles.row}>
      <Ionicons name={groupIcon} size={12} color={colors.textSecondary} />
      <Text style={styles.name}>{groupName}</Text>
      <Text style={styles.dot}>·</Text>
      <Text style={styles.time}>{timeAgo}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  name: {
    ...type.caption,
    color: colors.textSecondary,
  },
  dot: {
    color: colors.textTertiary,
    fontSize: 12,
  },
  time: {
    ...type.caption,
    color: colors.textTertiary,
  },
});
