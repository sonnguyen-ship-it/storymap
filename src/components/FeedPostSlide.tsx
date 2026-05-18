import * as Clipboard from "expo-clipboard";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { copy } from "../constants/copy";
import { fonts } from "../constants/fonts";
import { border, colors, type } from "../constants/theme";
import { PostBodyInline } from "./PostBodyInline";
import { MemeOverlayCanvas } from "./meme/MemeOverlayCanvas";
import { useFeed } from "../context/FeedContext";
import { extractInlineTags } from "../utils/inlineTags";
import { postMatchesCompany } from "../utils/match";
import { getPostImages } from "../utils/postImages";
import { buildPostShareLink } from "../utils/share";
import type { FeedPost } from "../types/feed";

type Props = {
  post: FeedPost;
  height: number;
  onEngage: (post: FeedPost) => void;
  onTagPress?: (tag: string) => void;
  onNext: () => void;
  showNext: boolean;
};

function RailButton({
  icon,
  label,
  count,
  active,
  activeColor,
  onPress,
}: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
  count?: number;
  active?: boolean;
  activeColor?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={styles.railBtn}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <View style={styles.railIconWrap}>
        <Ionicons
          name={icon}
          size={26}
          color={active ? activeColor ?? colors.red : colors.ink}
        />
      </View>
      {count !== undefined && count > 0 ? (
        <Text style={styles.railCount}>{count}</Text>
      ) : null}
    </Pressable>
  );
}

export function FeedPostSlide({
  post,
  height,
  onEngage,
  onTagPress,
  onNext,
  showNext,
}: Props) {
  const { width: screenW } = useWindowDimensions();
  const { user, likedIds, toggleLike, showToast } = useFeed();

  const liked = likedIds.has(post.id);
  const isMeme = post.postType === "meme";
  const images = getPostImages(post);
  const matches =
    !isMeme && post.label ? postMatchesCompany(post, user) : false;

  const memeCaption = post.caption?.trim() || post.body.trim();
  const primaryText = isMeme ? memeCaption : post.body.trim();
  const showInlinePills =
    (!isMeme && Boolean(post.label)) ||
    (isMeme && extractInlineTags(memeCaption).length > 0);

  const share = async () => {
    await Clipboard.setStringAsync(buildPostShareLink(post.id));
    showToast(copy.feed.linkCopied);
  };

  const defaultOverlay = {
    topText: "",
    botText: "",
    freeText: "",
    freeX: 50,
    freeY: 50,
    freeSize: 20,
    freeColor: "#FFFFFF",
  };

  return (
    <View style={[styles.slide, { height }]}>
      <View style={styles.media}>
        {images.length > 0 ? (
          images.length === 1 ? (
            isMeme ? (
              <MemeOverlayCanvas
                photoUri={images[0]}
                overlay={post.overlayData ?? defaultOverlay}
                variant="immersive"
              />
            ) : (
              <Image
                source={{ uri: images[0] }}
                style={styles.fillImage}
                resizeMode="cover"
                accessibilityLabel="Post photo"
              />
            )
          ) : (
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              style={styles.fill}
            >
              {images.map((uri, i) => (
                <View
                  key={`${post.id}-${i}`}
                  style={[styles.hSlide, { width: screenW }]}
                >
                  {isMeme && i === 0 ? (
                    <MemeOverlayCanvas
                      photoUri={uri}
                      overlay={post.overlayData ?? defaultOverlay}
                      variant="immersive"
                    />
                  ) : (
                    <Image
                      source={{ uri }}
                      style={styles.fillImage}
                      resizeMode="cover"
                    />
                  )}
                </View>
              ))}
            </ScrollView>
          )
        ) : (
          <View style={styles.textOnlyBg}>
            {primaryText ? (
              showInlinePills ? (
                <PostBodyInline
                  body={isMeme ? memeCaption : post.body}
                  label={post.label}
                  onTagPress={onTagPress}
                />
              ) : (
                <Text style={styles.textOnlyBody}>{primaryText}</Text>
              )
            ) : null}
          </View>
        )}
      </View>

      <View style={styles.footer} pointerEvents="box-none">
        <View style={styles.authorRow}>
          <View style={[styles.avatar, { backgroundColor: post.avatarBg }]}>
            <Text style={[styles.avatarText, { color: post.avatarColor }]}>
              {post.authorInitials}
            </Text>
          </View>
          <View style={styles.authorMeta}>
            <View style={styles.nameRow}>
              <Text style={styles.authorName} numberOfLines={1}>
                {post.authorName}
              </Text>
              {post.verified ? (
                <Ionicons
                  name="checkmark-circle"
                  size={14}
                  color={colors.surface}
                />
              ) : null}
            </View>
            <Text style={styles.groupLine} numberOfLines={1}>
              {post.groupName.toUpperCase()} · {post.timeAgo}
            </Text>
          </View>
        </View>

        {matches ? (
          <Text style={styles.matchLine}>{copy.feed.matchIndustry}</Text>
        ) : null}

        {images.length > 0 && primaryText ? (
          <View style={styles.caption}>
            {showInlinePills ? (
              <PostBodyInline
                body={isMeme ? memeCaption : post.body}
                label={post.label}
                onTagPress={onTagPress}
                lightText
              />
            ) : (
              <Text style={styles.captionText} numberOfLines={4}>
                {primaryText}
              </Text>
            )}
          </View>
        ) : null}
      </View>

      <View style={styles.rail}>
        <RailButton
          icon={liked ? "heart" : "heart-outline"}
          label="Like"
          count={post.likes}
          active={liked}
          onPress={() => toggleLike(post.id)}
        />
        <RailButton
          icon="chatbubble-outline"
          label="Comment"
          count={post.commentCount}
          onPress={() => onEngage(post)}
        />
        <RailButton
          icon="paper-plane-outline"
          label="Share"
          onPress={share}
        />
        {showNext ? (
          <RailButton
            icon="chevron-down"
            label={copy.feed.nextPost}
            onPress={onNext}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  slide: {
    width: "100%",
    backgroundColor: colors.ink,
    overflow: "hidden",
  },
  media: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.creamDark,
  },
  fill: {
    flex: 1,
  },
  fillImage: {
    width: "100%",
    height: "100%",
  },
  hSlide: {
    flex: 1,
    height: "100%",
  },
  textOnlyBg: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingRight: 88,
    backgroundColor: colors.cream,
  },
  textOnlyBody: {
    ...type.body,
    fontSize: 18,
    lineHeight: 26,
    color: colors.bodyText,
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 72,
    bottom: 0,
    paddingHorizontal: 14,
    paddingBottom: 16,
    paddingTop: 48,
    backgroundColor: "rgba(20, 20, 20, 0.55)",
  },
  authorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: border.width,
    borderColor: colors.surface,
  },
  avatarText: { fontSize: 12, fontWeight: "700" },
  authorMeta: { flex: 1, minWidth: 0 },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  authorName: {
    fontFamily: fonts.condensed,
    fontSize: 15,
    fontWeight: "700",
    color: colors.surface,
    letterSpacing: -0.3,
  },
  groupLine: {
    ...type.micro,
    color: "rgba(250, 247, 240, 0.75)",
    marginTop: 2,
  },
  matchLine: {
    ...type.micro,
    color: colors.red,
    marginBottom: 6,
  },
  caption: {
    marginTop: 4,
  },
  captionText: {
    ...type.body,
    color: colors.surface,
    fontSize: 15,
    lineHeight: 21,
  },
  rail: {
    position: "absolute",
    right: 8,
    bottom: 72,
    alignItems: "center",
    gap: 18,
    zIndex: 10,
  },
  railBtn: {
    alignItems: "center",
    gap: 4,
  },
  railIconWrap: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(250, 247, 240, 0.92)",
    borderWidth: border.width,
    borderColor: colors.border,
  },
  railCount: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.surface,
    textShadowColor: "rgba(0,0,0,0.6)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});
