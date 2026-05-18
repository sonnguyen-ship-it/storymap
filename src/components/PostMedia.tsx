import { Image, StyleSheet, View } from "react-native";
import { colors } from "../constants/theme";

type Props = {
  imageUrl?: string;
  seed: string;
  /** Square full-bleed like early Instagram */
  variant?: "feed" | "rounded";
};

export function PostMedia({
  imageUrl,
  seed,
  variant = "feed",
}: Props) {
  const uri =
    imageUrl ?? `https://picsum.photos/seed/${encodeURIComponent(seed)}/600/600`;

  return (
    <View style={[styles.wrap, variant === "feed" && styles.wrapFeed]}>
      <Image
        source={{ uri }}
        style={styles.image}
        resizeMode="cover"
        accessibilityLabel="Post image"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    overflow: "hidden",
    backgroundColor: colors.borderTertiary,
  },
  wrapFeed: {
    width: "100%",
  },
  image: {
    width: "100%",
    aspectRatio: 1,
  },
});
