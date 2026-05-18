import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { copy } from "../../constants/copy";
import { colors, layout } from "../../constants/theme";
import type { FeedPost } from "../../types/feed";
import { useIsDesktopLayout } from "../../utils/desktopLayout";

type Props = {
  visible: boolean;
  post: FeedPost | null;
  onClose: () => void;
  onSendToMynet: () => void;
  onSendDm: () => void;
};

export function PartnerInterestModal({
  visible,
  post,
  onClose,
  onSendToMynet,
  onSendDm,
}: Props) {
  const desktop = useIsDesktopLayout();
  if (!post) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={[styles.backdrop, desktop && styles.backdropDesktop]}>
        <View style={[styles.sheet, desktop && styles.sheetDesktop]}>
          <Text style={styles.title}>{copy.modals.expressInterest}</Text>
          <Text style={styles.subtitle}>
            {copy.modals.howRespond(post.authorName)}
          </Text>

          <Pressable style={styles.option} onPress={onSendToMynet}>
            <Ionicons name="folder-outline" size={22} color={colors.primary} />
            <View style={styles.optionText}>
              <Text style={styles.optionTitle}>{copy.modals.sendToMynet}</Text>
              <Text style={styles.optionDesc}>{copy.modals.sendToMynetDesc}</Text>
            </View>
          </Pressable>

          <Pressable style={styles.option} onPress={onSendDm}>
            <Ionicons name="chatbubble-outline" size={22} color={colors.primary} />
            <View style={styles.optionText}>
              <Text style={styles.optionTitle}>{copy.modals.sendDm}</Text>
              <Text style={styles.optionDesc}>{copy.modals.sendDmDesc}</Text>
            </View>
          </Pressable>

          <Pressable style={styles.cancelBtn} onPress={onClose}>
            <Text style={styles.cancelText}>{copy.modals.cancel}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },
  backdropDesktop: {
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 20,
    paddingBottom: 36,
  },
  sheetDesktop: {
    width: "100%",
    maxWidth: Math.min(layout.feedMaxWidth - 48, 480),
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
    marginBottom: 16,
  },
  option: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
  },
  optionText: { flex: 1 },
  optionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  optionDesc: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  cancelBtn: {
    marginTop: 8,
    paddingVertical: 14,
    alignItems: "center",
  },
  cancelText: {
    fontSize: 15,
    color: colors.textSecondary,
    fontWeight: "500",
  },
});
