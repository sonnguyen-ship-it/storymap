import { ActivityIndicator, ScrollView, StyleSheet, Text } from "react-native";
import { ConnectionRow } from "./ConnectionRow";
import { SESAME_TAB_COLORS } from "../../constants/sesameTabs";
import { sesame } from "../../constants/sesameTheme";
import type { ChatThread } from "../../types/messages";
import type { SesameTabKind } from "../../types/sesame";

type Props = {
  title: string;
  tab: SesameTabKind;
  threads: ChatThread[];
  ready: boolean;
  emptyText?: string;
  onPressThread: (thread: ChatThread) => void;
  compact?: boolean;
};

export function ConnectionsList({
  title,
  tab,
  threads,
  ready,
  emptyText = "Chưa có kết nối",
  onPressThread,
  compact = false,
}: Props) {
  const accent = SESAME_TAB_COLORS[tab];

  return (
    <>
      <Text style={[styles.section, { color: accent }]}>{title}</Text>
      {!ready ? (
        <ActivityIndicator color={accent} style={styles.loader} />
      ) : threads.length === 0 ? (
        <Text style={styles.empty}>{emptyText}</Text>
      ) : (
        <ScrollView
          style={compact ? styles.scrollCompact : styles.scroll}
          contentContainerStyle={styles.list}
          nestedScrollEnabled
          showsVerticalScrollIndicator={false}
        >
          {threads.map((t) => (
            <ConnectionRow
              key={t.id}
              thread={t}
              onPress={() => onPressThread(t)}
            />
          ))}
        </ScrollView>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  section: {
    fontSize: 11,
    paddingHorizontal: 16,
    marginTop: 12,
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    fontWeight: "700",
  },
  loader: { marginVertical: 16 },
  empty: {
    color: sesame.muted,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
  },
  scroll: { flex: 1 },
  scrollCompact: { maxHeight: 220 },
  list: { paddingHorizontal: 12, paddingBottom: 16 },
});
