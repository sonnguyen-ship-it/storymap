import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { CommonActions, useNavigation } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { PostRenderer } from "../components/feed/PostRenderer";
import { RabbitBadge } from "../components/feed/RabbitBadge";
import { useMobileFrame } from "../context/MobileFrameContext";
import { useAuth } from "../context/AuthContext";
import { useAuthPrompt } from "../context/AuthPromptContext";
import { useMessages } from "../context/MessagesContext";
import { useNetNetFeed } from "../context/NetNetFeedContext";
import { getFeedUser } from "../data/feedUsers";
import { useFeedScreen } from "../hooks/useFeed";
import { useRabbitHole } from "../hooks/useRabbitHole";
import { copy } from "../constants/copy";
import { netnet } from "../constants/netnetTheme";
import { netnetFonts } from "../constants/netnetFonts";
import type { PersonTag, Tag } from "../types/post";
import type { FeedStackParamList } from "../types/navigation";

type Props = NativeStackScreenProps<FeedStackParamList, "Feed">;

export function FeedScreen(_props: Props) {
  const navigation = useNavigation();
  const [heartFlashKey, setHeartFlashKey] = useState(0);
  const { user } = useAuth();
  const { requireAuth } = useAuthPrompt();
  const { getOrCreateThread } = useMessages();

  const { posts: allPosts } = useNetNetFeed();

  const {
    hole,
    filteredPosts,
    enterTopic,
    enterPerson,
    exit,
  } = useRabbitHole(allPosts);

  const {
    posts,
    currentPost,
    currentIndex,
    paused,
    postKey,
    goNext,
    goToIndex,
    savePost,
    setPaused,
    resetForPosts,
  } = useFeedScreen(filteredPosts);

  const prevPostCount = useRef(allPosts.length);
  const userRef = useRef(user);
  userRef.current = user;

  useEffect(() => {
    resetForPosts();
  }, [hole, resetForPosts]);

  useEffect(() => {
    if (allPosts.length > prevPostCount.current) {
      goToIndex(0);
      resetForPosts();
    }
    prevPostCount.current = allPosts.length;
  }, [allPosts.length, goToIndex, resetForPosts]);

  const handleExitRabbit = useCallback(() => {
    const idx = exit();
    goToIndex(idx);
  }, [exit, goToIndex]);

  const handleSave = useCallback(() => {
    if (!currentPost || currentPost.saved) return;
    requireAuth(() => savePost(currentPost.id));
  }, [currentPost, savePost, requireAuth]);

  const handleHeartFlash = useCallback(() => {
    setHeartFlashKey((k) => k + 1);
  }, []);

  const handleMessage = useCallback(() => {
    if (!currentPost) return;

    const post = currentPost;
    requireAuth(() => {
      const u = userRef.current;
      if (!u || post.author_id === u.id) return;

      const poster = getFeedUser(post.author_id);
      const threadId = getOrCreateThread({
        userId: post.author_id,
        name: post.author_name,
        initials: post.author_initials,
        avatarColor: poster?.avatarColor ?? "#FAF7F0",
        avatarBg: poster?.avatarBg ?? post.author_avatar_color,
      });

      navigation.dispatch(
        CommonActions.navigate({
          name: "MessagesTab",
          params: {
            screen: "Thread",
            params: {
              threadId,
              draft: copy.messages.helloDraft,
            },
          },
        }),
      );
    });
  }, [currentPost, requireAuth, getOrCreateThread, navigation]);

  const handlePosterPress = useCallback(() => {
    if (!currentPost || currentPost.is_review) return;
    enterPerson(
      {
        userId: currentPost.author_id,
        name: currentPost.author_name,
        initials: currentPost.author_initials,
        avatarColor: currentPost.author_avatar_color,
      },
      currentIndex,
    );
  }, [currentPost, currentIndex, enterPerson]);

  const handleTagPress = useCallback(
    (tag: Tag) => {
      enterTopic(tag, currentIndex);
    },
    [currentIndex, enterTopic],
  );

  const handlePersonPress = useCallback(
    (person: PersonTag) => {
      enterPerson(
        {
          userId: person.user_id,
          name: person.name,
          initials: person.initials,
          avatarColor: person.avatar_color,
        },
        currentIndex,
      );
    },
    [currentIndex, enterPerson],
  );

  const { topInset } = useMobileFrame();
  const personHole = hole?.kind === "person" ? hole : null;

  if (!currentPost) {
    const noFeedPosts = filteredPosts.length === 0 && !hole;
    return (
      <View style={styles.root}>
        {hole ? (
          <RabbitBadge
            hole={hole}
            onExit={handleExitRabbit}
            topOffset={topInset + 44}
          />
        ) : null}
        <View style={styles.empty}>
          {personHole ? (
            <>
              <Text style={styles.emptyTitle}>
                {copy.feed.emptyReviewsTitle(personHole.name)}
              </Text>
              <Text style={styles.emptyBody}>{copy.feed.emptyReviewsBody}</Text>
            </>
          ) : noFeedPosts ? (
            <Text style={styles.emptyTitle}>{copy.feed.emptyFilter}</Text>
          ) : (
            <ActivityIndicator color={netnet.postCanvasText} />
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {hole ? (
        <RabbitBadge
          hole={hole}
          onExit={handleExitRabbit}
          topOffset={topInset + 44}
        />
      ) : null}

      <PostRenderer
        key={`${currentPost.id}-${postKey}`}
        post={currentPost}
        postKey={postKey}
        paused={paused}
        heartFlashKey={heartFlashKey}
        onPauseChange={setPaused}
        onSave={handleSave}
        onHeartFlash={handleHeartFlash}
        onNext={goNext}
        onAutoAdvance={goNext}
        onMessage={handleMessage}
        onPosterPress={handlePosterPress}
        onTagPress={handleTagPress}
        onPersonPress={handlePersonPress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: netnet.postCanvas,
  },
  empty: {
    flex: 1,
    backgroundColor: netnet.postCanvas,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontFamily: netnetFonts.uiMedium,
    fontSize: 16,
    color: netnet.postCanvasText,
    textAlign: "center",
    marginBottom: 8,
  },
  emptyBody: {
    fontFamily: netnetFonts.ui,
    fontSize: 14,
    color: "rgba(250, 247, 240, 0.55)",
    textAlign: "center",
    lineHeight: 21,
  },
});
