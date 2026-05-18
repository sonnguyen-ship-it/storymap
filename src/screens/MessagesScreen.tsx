import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { NarrowFeedShell } from "../components/NarrowFeedShell";
import { copy } from "../constants/copy";
import { fonts } from "../constants/fonts";
import { border, colors, radii, type } from "../constants/theme";
import { useMessages } from "../context/MessagesContext";
import type { MessagesStackParamList } from "../types/navigation";

type Props = NativeStackScreenProps<MessagesStackParamList, "Inbox">;

export function MessagesScreen({ navigation }: Props) {
  const { threads, ready } = useMessages();

  return (
    <NarrowFeedShell>
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <View style={styles.header}>
          <Text style={styles.title}>{copy.messages.title}</Text>
        </View>

        {!ready ? (
          <ActivityIndicator style={styles.loader} color={colors.ink} />
        ) : (
          <ScrollView contentContainerStyle={styles.scroll}>
            <Text style={styles.section}>{copy.messages.threads}</Text>
            {threads.length === 0 ? (
              <Text style={styles.empty}>{copy.messages.emptyInbox}</Text>
            ) : (
              threads.map((t) => (
                <Pressable
                  key={t.id}
                  style={styles.row}
                  onPress={() =>
                    navigation.navigate("Thread", { threadId: t.id })
                  }
                >
                  <View
                    style={[styles.avatar, { backgroundColor: t.avatarBg }]}
                  >
                    <Text style={[styles.initials, { color: t.avatarColor }]}>
                      {t.initials}
                    </Text>
                  </View>
                  <View style={styles.meta}>
                    <Text style={styles.name}>{t.name}</Text>
                    <Text style={styles.preview} numberOfLines={1}>
                      {t.preview}
                    </Text>
                  </View>
                  <Text style={styles.time}>{t.timeAgo}</Text>
                </Pressable>
              ))
            )}
          </ScrollView>
        )}
      </SafeAreaView>
    </NarrowFeedShell>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: border.width,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 18,
    letterSpacing: 0.5,
    color: colors.ink,
  },
  loader: { marginTop: 40 },
  scroll: { padding: 12, paddingBottom: 24 },
  section: {
    ...type.micro,
    color: colors.inkMuted,
    marginBottom: 10,
  },
  empty: {
    ...type.body,
    color: colors.textTertiary,
    lineHeight: 22,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderWidth: border.width,
    borderColor: colors.border,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    marginBottom: 8,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: border.width,
    borderColor: colors.border,
  },
  initials: {
    fontFamily: fonts.medium,
    fontSize: 14,
    fontWeight: "700",
  },
  meta: { flex: 1, minWidth: 0 },
  name: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.ink,
  },
  preview: {
    ...type.bodySmall,
    color: colors.textTertiary,
    marginTop: 2,
  },
  time: {
    fontSize: 11,
    color: colors.textTertiary,
  },
});
