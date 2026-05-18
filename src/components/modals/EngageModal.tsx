import { useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { copy } from "../../constants/copy";
import { colors, layout } from "../../constants/theme";
import type { FeedPost } from "../../types/feed";
import { useIsDesktopLayout } from "../../utils/desktopLayout";

type Props = {
  visible: boolean;
  post: FeedPost | null;
  onClose: () => void;
  onAddComment: (text: string) => void;
  onDm: () => void;
};

export function EngageModal({
  visible,
  post,
  onClose,
  onAddComment,
  onDm,
}: Props) {
  const [text, setText] = useState("");
  const desktop = useIsDesktopLayout();

  if (!post) return null;

  const send = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onAddComment(trimmed);
    setText("");
  };

  return (
    <Modal visible={visible} animationType="slide">
      <View style={[styles.outer, desktop && styles.outerDesktop]}>
      <KeyboardAvoidingView
        style={[styles.flex, desktop && styles.flexDesktop]}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.header}>
          <Pressable onPress={onClose} hitSlop={12}>
            <Ionicons name="close" size={26} color={colors.text} />
          </Pressable>
          <Text style={styles.headerTitle}>{copy.engage.comments}</Text>
          <View style={{ width: 26 }} />
        </View>

        <FlatList
          data={post.comments}
          keyExtractor={(c) => c.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.empty}>{copy.engage.emptyComments}</Text>
          }
          renderItem={({ item }) => (
            <View style={styles.comment}>
              <View
                style={[styles.avatar, { backgroundColor: item.avatarBg }]}
              >
                <Text style={[styles.avatarText, { color: item.avatarColor }]}>
                  {item.authorInitials}
                </Text>
              </View>
              <View style={styles.commentBody}>
                <View style={styles.commentMeta}>
                  <Text style={styles.commentName}>{item.authorName}</Text>
                  <Text style={styles.commentTime}>{item.timeAgo}</Text>
                </View>
                <Text style={styles.commentText}>{item.text}</Text>
              </View>
            </View>
          )}
        />

        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder={copy.engage.addComment}
            placeholderTextColor={colors.textTertiary}
            value={text}
            onChangeText={setText}
            multiline
          />
          <Pressable style={styles.sendBtn} onPress={send}>
            <Text style={styles.sendText}>{copy.engage.send}</Text>
          </Pressable>
        </View>

        <Pressable style={styles.dmBtn} onPress={onDm}>
          <Ionicons name="lock-closed-outline" size={16} color={colors.primary} />
          <Text style={styles.dmText}>{copy.engage.dm}</Text>
        </Pressable>
      </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  outer: { flex: 1, backgroundColor: colors.bg },
  outerDesktop: {
    backgroundColor: colors.desktopBg,
    alignItems: "center",
  },
  flex: { flex: 1, backgroundColor: colors.bg, width: "100%" },
  flexDesktop: {
    maxWidth: layout.feedMaxWidth,
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  list: {
    padding: 16,
    paddingBottom: 8,
  },
  empty: {
    textAlign: "center",
    color: colors.textTertiary,
    marginTop: 40,
    fontSize: 14,
  },
  comment: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 12, fontWeight: "700" },
  commentBody: { flex: 1 },
  commentMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  commentName: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  commentTime: {
    fontSize: 12,
    color: colors.textTertiary,
  },
  commentText: {
    fontSize: 16,
    lineHeight: 23,
    color: colors.bodyText,
    marginTop: 4,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    fontSize: 16,
    lineHeight: 22,
    color: colors.bodyText,
    paddingVertical: 8,
  },
  sendBtn: {
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  sendText: {
    color: colors.primary,
    fontWeight: "600",
    fontSize: 15,
  },
  dmBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 14,
    paddingBottom: 28,
  },
  dmText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: "500",
  },
});
