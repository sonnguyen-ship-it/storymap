import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { netnet } from "../../constants/netnetTheme";
import { netnetFonts } from "../../constants/netnetFonts";
import type { Post } from "../../types/post";

type Props = {
  post: Post;
};

export function ReviewPostHeader({ post }: Props) {
  const rating = Math.min(5, Math.max(0, post.rating ?? 5));
  const target = post.review_target_name ?? "";
  const subject = post.review_subject ?? "Dịch vụ";

  return (
    <View style={styles.wrap} pointerEvents="none">
      <Text style={styles.kicker}>ĐÁNH GIÁ</Text>
      <Text style={styles.target} numberOfLines={2}>
        {subject} · {target}
      </Text>
      <View style={styles.stars}>
        {Array.from({ length: 5 }, (_, i) => (
          <Ionicons
            key={i}
            name={i < rating ? "star" : "star-outline"}
            size={16}
            color={i < rating ? "#E8B84A" : "rgba(250,247,240,0.35)"}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    marginBottom: 14,
    width: "100%",
  },
  kicker: {
    fontFamily: netnetFonts.uiMedium,
    fontSize: 11,
    letterSpacing: 1.2,
    color: "rgba(250, 247, 240, 0.5)",
    marginBottom: 6,
  },
  target: {
    fontFamily: netnetFonts.uiMedium,
    fontSize: 14,
    color: netnet.postCanvasText,
    textAlign: "center",
    marginBottom: 8,
  },
  stars: {
    flexDirection: "row",
    gap: 4,
  },
});
