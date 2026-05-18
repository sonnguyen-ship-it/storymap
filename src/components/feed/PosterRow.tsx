import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { netnet } from "../../constants/netnetTheme";
import { netnetFonts, netnetType } from "../../constants/netnetFonts";
import type { Post } from "../../types/post";

type Props = {
  post: Post;
  onPress: () => void;
  onDark?: boolean;
  variant?: "feed" | "review";
};

export function PosterRow({
  post,
  onPress,
  onDark = false,
  variant = "feed",
}: Props) {
  const isReview = variant === "review" || post.is_review;

  const hint = isReview
    ? `đánh giá cho ${post.review_target_name ?? ""}`
    : "chạm tên để xem đánh giá dịch vụ";

  return (
    <Pressable
      style={styles.row}
      onPress={isReview ? undefined : onPress}
      disabled={isReview}
      accessibilityRole="button"
      accessibilityLabel={isReview ? hint : post.author_name}
    >
      <View
        style={[
          styles.avatar,
          { backgroundColor: post.author_avatar_color },
        ]}
      >
        <Text style={styles.avatarText}>{post.author_initials}</Text>
      </View>
      <View style={styles.meta}>
        <View style={styles.nameRow}>
          <Text
            style={[styles.name, onDark && styles.nameOnDark]}
            numberOfLines={1}
          >
            {isReview ? post.author_name : post.author_name}
          </Text>
          {post.author_verified ? (
            <View style={styles.verified}>
              <Ionicons name="checkmark" size={7} color={netnet.surface} />
            </View>
          ) : null}
        </View>
        <Text
          style={[styles.ctx, onDark && styles.ctxOnDark]}
          numberOfLines={1}
        >
          {isReview ? "Người viết đánh giá" : post.author_ctx}
        </Text>
        <View style={styles.hintRow}>
          <Ionicons
            name={isReview ? "chatbubble-ellipses-outline" : "hand-left-outline"}
            size={11}
            color={onDark ? "rgba(250,247,240,0.45)" : netnet.dim}
          />
          <Text style={[styles.hint, onDark && styles.hintOnDark]}>{hint}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: netnet.borderWidth,
    borderColor: netnet.border,
  },
  avatarText: {
    fontFamily: netnetFonts.uiMedium,
    fontSize: 11,
    color: netnet.surface,
    fontWeight: "600",
  },
  meta: { flex: 1, minWidth: 0 },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  name: {
    fontFamily: netnetFonts.uiMedium,
    fontSize: 13,
    color: netnet.text,
  },
  nameOnDark: {
    color: netnet.surface,
  },
  verified: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: netnet.red,
    alignItems: "center",
    justifyContent: "center",
  },
  ctx: {
    ...netnetType.caption,
    color: netnet.muted,
    marginTop: 2,
    textTransform: "none",
    letterSpacing: -0.1,
  },
  hintRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  hint: {
    ...netnetType.caption,
    color: netnet.dim,
    textTransform: "none",
    letterSpacing: 0,
    flexShrink: 1,
  },
  ctxOnDark: {
    color: "rgba(250, 247, 240, 0.65)",
  },
  hintOnDark: {
    color: "rgba(250, 247, 240, 0.4)",
  },
});
