import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "./AuthContext";
import { MOCK_NETNET_POSTS } from "../data/mockNetnetPosts";
import { MOCK_REVIEWS } from "../data/mockReviews";
import type { Post } from "../types/post";
import { tagsFromBody } from "../utils/postTags";

type Value = {
  posts: Post[];
  addPhotoPost: (photoUri: string, body: string) => void;
};

const NetNetFeedContext = createContext<Value | null>(null);

export function NetNetFeedProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([
    ...MOCK_NETNET_POSTS,
    ...MOCK_REVIEWS,
  ]);

  const addPhotoPost = useCallback((photoUri: string, body: string) => {
    if (!user) return;
    const trimmed = body.trim();
    if (!trimmed) return;

    const post: Post = {
      id: `p-${Date.now()}`,
      type: "life",
      author_id: user.id,
      author_name: user.name,
      author_initials: user.initials,
      author_avatar_color: user.avatarBg,
      author_verified: user.verified,
      author_ctx: `${user.companyCategory} · ${user.district} · vừa xong`,
      author_echo_tier: null,
      video_url: null,
      thumbnail_url: photoUri,
      body: trimmed,
      tags: tagsFromBody(trimmed),
      person_tags: [],
      price: null,
      condition: null,
      district: null,
      bg_color: "#1a1520",
      saved: false,
      created_at: new Date().toISOString(),
    };

    setPosts((prev) => [post, ...prev]);
  }, [user]);

  const value = useMemo(
    () => ({ posts, addPhotoPost }),
    [posts, addPhotoPost],
  );

  return (
    <NetNetFeedContext.Provider value={value}>
      {children}
    </NetNetFeedContext.Provider>
  );
}

export function useNetNetFeed() {
  const ctx = useContext(NetNetFeedContext);
  if (!ctx) throw new Error("useNetNetFeed requires NetNetFeedProvider");
  return ctx;
}
