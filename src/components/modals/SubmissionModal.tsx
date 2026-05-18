import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { copy } from "../../constants/copy";
import { colors, layout } from "../../constants/theme";
import type { CurrentUser, FeedPost } from "../../types/feed";
import { useIsDesktopLayout } from "../../utils/desktopLayout";

type Props = {
  visible: boolean;
  post: FeedPost | null;
  user: CurrentUser;
  mode: "company" | "profile";
  onClose: () => void;
  onConfirm: () => void;
};

export function SubmissionModal({
  visible,
  post,
  user,
  mode,
  onClose,
  onConfirm,
}: Props) {
  const desktop = useIsDesktopLayout();
  if (!post) return null;

  const title =
    mode === "company" ? copy.modals.submitCompany : copy.modals.sendProfile;
  const explanation =
    mode === "company"
      ? copy.modals.companyExplain(post.authorName)
      : copy.modals.profileExplain(post.authorName);

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={[styles.backdrop, desktop && styles.backdropDesktop]}>
        <View style={[styles.sheet, desktop && styles.sheetDesktop]}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>
            {copy.modals.respondingTo(post.authorName)}
          </Text>

          <View style={styles.card}>
            <View
              style={[styles.avatar, { backgroundColor: user.avatarBg }]}
            >
              <Text style={[styles.avatarText, { color: user.avatarColor }]}>
                {user.initials}
              </Text>
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.cardName}>
                {mode === "company" ? user.companyName : user.name}
              </Text>
              <Text style={styles.cardMeta}>
                {mode === "company"
                  ? copy.modals.yourCompany
                  : copy.modals.yourProfile}{" "}
                ·{" "}
                {user.verified
                  ? copy.modals.verifiedEmployee
                  : copy.modals.unverifiedReferral}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.strip,
              user.verified ? styles.stripVerified : styles.stripUnverified,
            ]}
          >
            <Ionicons
              name={user.verified ? "checkmark-circle" : "alert-circle"}
              size={18}
              color={user.verified ? colors.success : colors.warning}
            />
            <Text
              style={[
                styles.stripText,
                user.verified ? styles.stripTextVerified : styles.stripTextUnverified,
              ]}
            >
              {user.verified
                ? copy.modals.verifiedShow
                : copy.modals.unverifiedLabel}
            </Text>
          </View>

          <Text style={styles.explanation}>{explanation}</Text>

          <View style={styles.actions}>
            <Pressable style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelText}>{copy.modals.cancel}</Text>
            </Pressable>
            <Pressable style={styles.confirmBtn} onPress={onConfirm}>
              <Text style={styles.confirmText}>{copy.modals.confirm}</Text>
            </Pressable>
          </View>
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
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 14,
    fontWeight: "700",
  },
  cardBody: { flex: 1 },
  cardName: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  cardMeta: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  strip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
    padding: 10,
    borderRadius: 8,
  },
  stripVerified: { backgroundColor: colors.successBg },
  stripUnverified: { backgroundColor: colors.warningBg },
  stripText: { flex: 1, fontSize: 13 },
  stripTextVerified: { color: colors.success },
  stripTextUnverified: { color: colors.warning },
  explanation: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
    marginTop: 12,
    marginBottom: 20,
  },
  actions: {
    flexDirection: "row",
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
  },
  cancelText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  confirmBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: "center",
  },
  confirmText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#fff",
  },
});
