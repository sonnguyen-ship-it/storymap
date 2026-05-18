import * as Clipboard from "expo-clipboard";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { copy } from "../constants/copy";
import { fonts } from "../constants/fonts";
import { border, colors, type } from "../constants/theme";
import { PostBodyInline } from "./PostBodyInline";
import { PostMediaRow } from "./PostMediaRow";
import { useFeed } from "../context/FeedContext";
import { extractInlineTags } from "../utils/inlineTags";
import { postMatchesCompany } from "../utils/match";
import { getPostImages } from "../utils/postImages";
import { buildPostShareLink } from "../utils/share";
import type { FeedPost } from "../types/feed";

type Props = {
  post: FeedPost;
  onEngage: (post: FeedPost) => void;
  onTagPress?: (tag: string) => void;
};

export function PostCard({ post, onEngage, onTagPress }: Props) {
  const { user, likedIds, savedIds, toggleLike, toggleSave, showToast } = useFeed();

  const liked = likedIds.has(post.id);
  const saved = savedIds.has(post.id);
  const isMeme = post.postType === "meme";
  const images = getPostImages(post);
  const matches =
    !isMeme && post.label ? postMatchesCompany(post, user) : false;
  const previewComments = post.comments.slice(-2);

  const memeCaption = post.caption?.trim() || post.body.trim();
  const primaryText = isMeme ? memeCaption : post.body.trim();
  const showInlinePills =
    (!isMeme && Boolean(post.label)) ||
    (isMeme && extractInlineTags(memeCaption).length > 0);

  const share = async () => {
    await Clipboard.setStringAsync(buildPostShareLink(post.id));
    showToast(copy.feed.linkCopied);
  };

  return (
    <View style={styles.card}>
      <View style={styles.thread}>
        <View style={[styles.avatar, { backgroundColor: post.avatarBg }]}>
          <Text style={[styles.avatarText, { color: post.avatarColor }]}>
            {post.authorInitials}
          </Text>
        </View>

        <View style={styles.content}>
          <View style={styles.meta}>
            <Text style={styles.authorName}>{post.authorName}</Text>
            {post.verified ? (
              <Ionicons name="checkmark-circle" size={14} color={colors.ink} />
            ) : null}
            <Text style={styles.metaDot}>·</Text>
            <Text style={styles.time}>{post.timeAgo}</Text>
          </View>

          <Text style={styles.groupLine}>{post.groupName.toUpperCase()}</Text>

          {matches ? (
            <Text style={styles.matchLine}>{copy.feed.matchIndustry}</Text>
          ) : null}

          {primaryText ? (
            <View style={styles.textBlock}>
              {showInlinePills ? (
                <PostBodyInline
                  body={isMeme ? memeCaption : post.body}
                  label={post.label}
                  onTagPress={onTagPress}
                />
              ) : (
                <Text style={styles.body}>{primaryText}</Text>
              )}
            </View>
          ) : null}

          {images.length > 0 ? (
            <PostMediaRow
              urls={images}
              seed={post.id}
              memeOverlay={
                isMeme
                  ? post.overlayData ?? {
                      topText: "",
                      botText: "",
                      freeText: "",
                      freeX: 50,
                      freeY: 50,
                      freeSize: 20,
                      freeColor: "#FFFFFF",
                    }
                  : undefined
              }
            />
          ) : null}

          <View style={styles.actions}>
            <Pressable style={styles.action} onPress={() => toggleLike(post.id)}>
              <Ionicons
                name={liked ? "heart" : "heart-outline"}
                size={20}
                color={liked ? colors.red : colors.ink}
              />
              {post.likes > 0 ? (
                <Text style={styles.actionCount}>{post.likes}</Text>
              ) : null}
            </Pressable>
            <Pressable style={styles.action} onPress={() => onEngage(post)}>
              <Ionicons
                name="chatbubble-outline"
                size={20}
                color={colors.ink}
              />
              {post.commentCount > 0 ? (
                <Text style={styles.actionCount}>{post.commentCount}</Text>
              ) : null}
            </Pressable>
            <Pressable style={styles.action} onPress={share}>
              <Ionicons name="paper-plane-outline" size={18} color={colors.ink} />
            </Pressable>
            <View style={styles.actionSpacer} />
            <Pressable style={styles.action} onPress={() => toggleSave(post.id)}>
              <Ionicons
                name={saved ? "bookmark" : "bookmark-outline"}
                size={18}
                color={colors.ink}
              />
            </Pressable>
          </View>

          {post.commentCount > 2 ? (
            <Pressable onPress={() => onEngage(post)}>
              <Text style={styles.viewComments}>
                {copy.feed.viewReplies(post.commentCount).toUpperCase()}
              </Text>
            </Pressable>
          ) : null}

          {previewComments.map((c) => (
            <Text key={c.id} style={styles.replyPreview} numberOfLines={2}>
              <Text style={styles.replyName}>{c.authorName}</Text> {c.text}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: border.width,
    borderColor: colors.border,
    borderRadius: 3,
    padding: 12,
  },
  thread: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: border.width,
    borderColor: colors.border,
  },
  avatarText: { fontSize: 11, fontWeight: "700" },
  content: {
    flex: 1,
    minWidth: 0,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 4,
  },
  authorName: {
    fontFamily: fonts.condensed,
    fontSize: 14,
    fontWeight: "600",
    color: colors.ink,
    letterSpacing: -0.3,
  },
  metaDot: {
    color: colors.inkFaint,
    fontSize: 13,
  },
  time: {
    fontSize: 12,
    color: colors.inkFaint,
    letterSpacing: -0.1,
  },
  groupLine: {
    ...type.micro,
    color: colors.inkMuted,
    marginTop: 2,
    marginBottom: 6,
  },
  matchLine: {
    ...type.micro,
    color: colors.red,
    marginBottom: 6,
  },
  textBlock: {
    marginBottom: 4,
  },
  body: {
    ...type.body,
    color: colors.bodyText,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: border.width,
    borderTopColor: colors.border,
    gap: 2,
  },
  action: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 4,
    paddingRight: 10,
  },
  actionCount: {
    fontSize: 12,
    color: colors.inkMuted,
    fontWeight: "600",
    letterSpacing: -0.2,
  },
  actionSpacer: { flex: 1 },
  viewComments: {
    ...type.micro,
    color: colors.inkFaint,
    marginTop: 10,
  },
  replyPreview: {
    ...type.bodySmall,
    color: colors.inkMuted,
    marginTop: 8,
  },
  replyName: {
    fontFamily: fonts.condensed,
    fontWeight: "600",
    color: colors.ink,
  },
});
