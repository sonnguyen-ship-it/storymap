import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MOCK_NETNET_POSTS } from "../data/mockNetnetPosts";
import type { Post } from "../types/post";
import { netnet } from "../constants/netnetTheme";

export function useFeedScreen(posts: Post[] = MOCK_NETNET_POSTS) {
  const [savedIds, setSavedIds] = useState<Set<string>>(() => new Set());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [postKey, setPostKey] = useState(0);
  const advanceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const postsWithSaved = useMemo(
    () =>
      posts.map((p) => ({
        ...p,
        saved: savedIds.has(p.id),
      })),
    [posts, savedIds],
  );

  const currentPost = postsWithSaved[currentIndex] ?? null;

  const goNext = useCallback(() => {
    if (postsWithSaved.length === 0) return;
    setCurrentIndex((i) => (i + 1) % postsWithSaved.length);
    setPostKey((k) => k + 1);
  }, [postsWithSaved.length]);

  const goToIndex = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(index, postsWithSaved.length - 1));
      setCurrentIndex(clamped);
      setPostKey((k) => k + 1);
    },
    [postsWithSaved.length],
  );

  const savePost = useCallback((postId: string) => {
    setSavedIds((prev) => new Set(prev).add(postId));
  }, []);

  const setPausedState = useCallback((value: boolean) => {
    setPaused(value);
  }, []);

  useEffect(() => {
    if (currentIndex >= postsWithSaved.length && postsWithSaved.length > 0) {
      setCurrentIndex(0);
    }
  }, [currentIndex, postsWithSaved.length]);

  useEffect(() => {
    if (paused || !currentPost) return;
    if (advanceRef.current) clearTimeout(advanceRef.current);
    advanceRef.current = setTimeout(() => {
      goNext();
    }, netnet.autoAdvanceMs);
    return () => {
      if (advanceRef.current) clearTimeout(advanceRef.current);
    };
  }, [currentIndex, paused, currentPost?.id, postKey, goNext]);

  const resetForPosts = useCallback(() => {
    setCurrentIndex(0);
    setPostKey((k) => k + 1);
  }, []);

  return {
    posts: postsWithSaved,
    currentPost,
    currentIndex,
    paused,
    postKey,
    savedIds,
    goNext,
    goToIndex,
    savePost,
    setPaused: setPausedState,
    resetForPosts,
  };
}
