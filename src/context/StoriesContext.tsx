import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MOCK_FRIEND_STORIES } from "../data/mockSesameSocial";
import type { FriendStory } from "../types/sesame";

const viewedStoriesKey = (userId: string) => `@sesame/story-viewed/${userId}`;

type StoriesContextValue = {
  ready: boolean;
  stories: FriendStory[];
  unviewedStories: FriendStory[];
  markStoryViewed: (storyId: string) => void;
};

const StoriesContext = createContext<StoriesContextValue | null>(null);

export function StoriesProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(true);
  const [stories, setStories] = useState<FriendStory[]>(MOCK_FRIEND_STORIES);
  const [viewedIds, setViewedIds] = useState<string[]>([]);

  useEffect(() => {
    (async () => {
      const raw = await AsyncStorage.getItem(viewedStoriesKey("guest"));
      const viewed = raw ? (JSON.parse(raw) as string[]) : [];
      setViewedIds(viewed);
      setStories(
        MOCK_FRIEND_STORIES.map((s) => ({
          ...s,
          viewed: viewed.includes(s.id),
        })),
      );
      setReady(true);
    })();
  }, []);

  const markStoryViewed = useCallback((storyId: string) => {
    setViewedIds((prev) => {
      if (prev.includes(storyId)) return prev;
      const next = [...prev, storyId];
      AsyncStorage.setItem(viewedStoriesKey("guest"), JSON.stringify(next));
      return next;
    });
    setStories((prev) =>
      prev.map((s) => (s.id === storyId ? { ...s, viewed: true } : s)),
    );
  }, []);

  const unviewedStories = useMemo(
    () => stories.filter((s) => !s.viewed),
    [stories],
  );

  const value = useMemo(
    () => ({ ready, stories, unviewedStories, markStoryViewed }),
    [ready, stories, unviewedStories, markStoryViewed],
  );

  return (
    <StoriesContext.Provider value={value}>{children}</StoriesContext.Provider>
  );
}

export function useStories() {
  const ctx = useContext(StoriesContext);
  if (!ctx) throw new Error("useStories must be used within StoriesProvider");
  return ctx;
}
