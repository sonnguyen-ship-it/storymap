import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ActionButtons } from "./ActionButtons";
import { InlineBodyText } from "./InlineBodyText";
import { PosterRow } from "./PosterRow";
import { ReviewPostHeader } from "./ReviewPostHeader";
import { useMobileFrame } from "../../context/MobileFrameContext";
import { conditionBadge, netnet } from "../../constants/netnetTheme";
import { netnetFonts } from "../../constants/netnetFonts";
import type { PersonTag, Post, Tag } from "../../types/post";

type Props = {
  post: Post;
  onPosterPress: () => void;
  onTagPress: (tag: Tag) => void;
  onPersonPress: (person: PersonTag) => void;
  onSave: () => void;
  onMessage: () => void;
  onNext: () => void;
  onPressIn?: () => void;
  onPressOut?: () => void;
  onPress?: () => void;
};

/** Minh Trần–style canvas: solid dark fill, centered copy, no photo frame */
export function FullScreenPostLayout({
  post,
  onPosterPress,
  onTagPress,
  onPersonPress,
  onSave,
  onMessage,
  onNext,
  onPressIn,
  onPressOut,
  onPress,
}: Props) {
  const { topInset, tabBarHeight, horizontalPad } = useMobileFrame();
  const mediaUri = post.thumbnail_url ?? post.video_url;
  const hasPhoto = Boolean(mediaUri);
  const canvasBg = post.bg_color ?? netnet.postCanvas;
  const onDark = true;
  const bottomPad = tabBarHeight + 12;
  const isSell = !post.is_review && post.type === "sell" && Boolean(post.price);
  const isReview = Boolean(post.is_review);

  return (
    <View style={[styles.root, { backgroundColor: canvasBg }]}>
      {hasPhoto ? (
        <>
          <Image
            source={{ uri: mediaUri! }}
            style={styles.photo}
            resizeMode="cover"
          />
          <View style={styles.scrim} />
        </>
      ) : null}

      <Pressable
        style={StyleSheet.absoluteFill}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel="Post"
      />

      <View
        style={[
          styles.centered,
          {
            paddingTop: topInset + 56,
            paddingBottom: bottomPad + 40,
            paddingHorizontal: horizontalPad + 14,
          },
        ]}
        pointerEvents="box-none"
      >
        {isReview ? <ReviewPostHeader post={post} /> : null}

        {isSell ? (
          <View style={styles.sellBlock} pointerEvents="none">
            <Text style={styles.price}>{post.price}</Text>
            <View style={styles.sellMeta}>
              {post.condition ? (
                <View
                  style={[
                    styles.badge,
                    { backgroundColor: conditionBadge[post.condition].bg },
                  ]}
                >
                  <Text
                    style={[
                      styles.badgeText,
                      { color: conditionBadge[post.condition].tc },
                    ]}
                  >
                    {conditionBadge[post.condition].label}
                  </Text>
                </View>
              ) : null}
              {post.district ? (
                <View style={styles.districtRow}>
                  <Ionicons
                    name="location-outline"
                    size={12}
                    color="rgba(250, 247, 240, 0.65)"
                  />
                  <Text style={styles.district}>{post.district}</Text>
                </View>
              ) : null}
            </View>
          </View>
        ) : null}

        <InlineBodyText
          body={post.body}
          onTagPress={onTagPress}
          variant="centered"
          onDark={onDark}
        />
      </View>

      <View
        style={[
          styles.poster,
          { bottom: bottomPad, left: horizontalPad, right: 72 },
        ]}
        pointerEvents="box-none"
      >
        <PosterRow
          post={post}
          onPress={onPosterPress}
          onDark
          variant={isReview ? "review" : "feed"}
        />
      </View>

      <View
        style={[
          styles.actions,
          {
            right: horizontalPad,
            top: topInset + 72,
            bottom: bottomPad + 24,
          },
        ]}
        pointerEvents="box-none"
      >
        <ActionButtons
          layout="floating"
          saved={post.saved}
          onSave={onSave}
          onMessage={onMessage}
          onNext={onNext}
          onDark
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
  },
  photo: {
    ...StyleSheet.absoluteFillObject,
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: netnet.overlay,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  sellBlock: {
    alignItems: "center",
    marginBottom: 16,
    width: "100%",
  },
  price: {
    fontFamily: netnetFonts.uiMedium,
    fontSize: 20,
    color: netnet.postCanvasText,
    textAlign: "center",
  },
  sellMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
  },
  badge: {
    borderRadius: netnet.radii.sm,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: netnet.borderWidth,
    borderColor: "rgba(255,255,255,0.2)",
  },
  badgeText: {
    fontFamily: netnetFonts.uiMedium,
    fontSize: 11,
  },
  districtRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  district: {
    fontFamily: netnetFonts.ui,
    fontSize: 11,
    color: "rgba(250, 247, 240, 0.65)",
  },
  poster: {
    position: "absolute",
    zIndex: 10,
  },
  actions: {
    position: "absolute",
    justifyContent: "center",
    zIndex: 20,
  },
});
