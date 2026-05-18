import { useCallback, useMemo, useState } from "react";
import type { Post, Tag } from "../types/post";
import { postHasTag } from "../utils/postTags";

export type TopicRabbit = {
  kind: "topic";
  tag: Tag;
};

export type PersonRabbit = {
  kind: "person";
  userId: string;
  name: string;
  initials: string;
  avatarColor: string;
};

export type RabbitHole = TopicRabbit | PersonRabbit;

export function isFeedPost(post: Post): boolean {
  return !post.is_review;
}

export function isReviewForUser(post: Post, userId: string): boolean {
  return Boolean(post.is_review && post.review_target_id === userId);
}

export function useRabbitHole(allPosts: Post[]) {
  const [hole, setHole] = useState<RabbitHole | null>(null);
  const [returnIndex, setReturnIndex] = useState(0);

  const feedPosts = useMemo(
    () => allPosts.filter(isFeedPost),
    [allPosts],
  );

  const enterTopic = useCallback((tag: Tag, currentIndex: number) => {
    setReturnIndex(currentIndex);
    setHole({ kind: "topic", tag });
  }, []);

  const enterPerson = useCallback(
    (
      person: {
        userId: string;
        name: string;
        initials: string;
        avatarColor: string;
      },
      currentIndex: number,
    ) => {
      setReturnIndex(currentIndex);
      setHole({
        kind: "person",
        userId: person.userId,
        name: person.name,
        initials: person.initials,
        avatarColor: person.avatarColor,
      });
    },
    [],
  );

  const exit = useCallback(() => {
    setHole(null);
    return returnIndex;
  }, [returnIndex]);

  const filteredPosts = useMemo(() => {
    if (!hole) return feedPosts;
    if (hole.kind === "topic") {
      return feedPosts.filter((p) => postHasTag(p.body, hole.tag.label));
    }
    return allPosts
      .filter((p) => isReviewForUser(p, hole.userId))
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );
  }, [allPosts, feedPosts, hole]);

  const reviewCountForPerson = useCallback(
    (userId: string) =>
      allPosts.filter((p) => isReviewForUser(p, userId)).length,
    [allPosts],
  );

  return {
    hole,
    feedPosts,
    filteredPosts,
    enterTopic,
    enterPerson,
    exit,
    returnIndex,
    reviewCountForPerson,
  };
}
