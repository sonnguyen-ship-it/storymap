import { Pressable, StyleSheet, Text, View } from "react-native";
import { ConnectionBadge } from "./ConnectionBadge";
import { sesame } from "../../constants/sesameTheme";
import type { ChatThread } from "../../types/messages";

type Props = {
  thread: ChatThread;
  onPress: () => void;
};

export function ConnectionRow({ thread, onPress }: Props) {
  return (
    <Pressable style={styles.row} onPress={onPress}>
      <View style={styles.avatarWrap}>
        <View style={[styles.avatar, { backgroundColor: thread.avatarBg }]}>
          <Text style={[styles.initials, { color: thread.avatarColor }]}>
            {thread.initials}
          </Text>
        </View>
        <ConnectionBadge
          tab={thread.tab}
          icon={thread.badgeIcon}
          color={thread.badgeColor}
        />
      </View>
      <View style={styles.meta}>
        <Text style={styles.name}>{thread.name}</Text>
        <Text style={styles.preview} numberOfLines={1}>
          {thread.preview}
        </Text>
      </View>
      <Text style={styles.time}>{thread.timeAgo}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: sesame.border,
  },
  avatarWrap: {
    width: 48,
    height: 48,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  initials: { fontWeight: "700", fontSize: 16 },
  meta: { flex: 1 },
  name: { color: sesame.text, fontSize: 16, fontWeight: "600" },
  preview: { color: sesame.muted, fontSize: 14, marginTop: 2 },
  time: { color: sesame.muted, fontSize: 12 },
});
