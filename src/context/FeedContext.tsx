import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { copy } from "../constants/copy";
import { CURRENT_USER } from "../data/currentUser";
import { MOCK_GROUPS } from "../data/mockGroups";
import { createMemePost, createPost, fetchPosts, insertMynetItem } from "../lib/posts";
import type {
  CreateMemePostInput,
  CurrentUser,
  FeedComment,
  FeedGroup,
  FeedPost,
  PostLabel,
} from "../types/feed";

type MemePostInput = Omit<
  CreateMemePostInput,
  | "authorId"
  | "authorName"
  | "authorInitials"
  | "avatarBg"
  | "avatarColor"
  | "companyName"
  | "verified"
>;

type FeedContextValue = {
  user: CurrentUser;
  groups: FeedGroup[];
  posts: FeedPost[];
  loading: boolean;
  likedIds: Set<string>;
  savedIds: Set<string>;
  submittedIds: Set<string>;
  toast: string | null;
  refreshPosts: () => Promise<void>;
  addPost: (label: PostLabel, body: string, groupId?: string) => Promise<boolean>;
  addMemePost: (input: MemePostInput) => Promise<boolean>;
  toggleLike: (postId: string) => void;
  toggleSave: (postId: string) => void;
  submitCompany: (post: FeedPost) => void;
  sendProfile: (post: FeedPost) => void;
  addComment: (postId: string, text: string) => void;
  showToast: (message: string) => void;
  clearToast: () => void;
};

const FeedContext = createContext<FeedContextValue | null>(null);

export function FeedProvider({ children }: { children: ReactNode }) {
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [submittedIds, setSubmittedIds] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<string | null>(null);

  const groups = MOCK_GROUPS;

  const showToast = useCallback((message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 2200);
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  const refreshPosts = useCallback(async () => {
    setLoading(true);
    const next = await fetchPosts();
    setPosts(next);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refreshPosts();
  }, [refreshPosts]);

  const toggleLike = useCallback((postId: string) => {
    setLikedIds((prev) => {
      const wasLiked = prev.has(postId);
      setPosts((posts) =>
        posts.map((p) =>
          p.id === postId
            ? { ...p, likes: p.likes + (wasLiked ? -1 : 1) }
            : p,
        ),
      );
      const next = new Set(prev);
      if (wasLiked) next.delete(postId);
      else next.add(postId);
      return next;
    });
  }, []);

  const toggleSave = useCallback(
    (postId: string) => {
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (next.has(postId)) {
          next.delete(postId);
          showToast(copy.toast.removed);
        } else {
          next.add(postId);
          showToast(copy.toast.saved);
        }
        return next;
      });
    },
    [showToast],
  );

  const submitCompany = useCallback(
    (post: FeedPost) => {
      setSubmittedIds((prev) => new Set(prev).add(post.id));
      setPosts((prev) =>
        prev.map((p) =>
          p.id === post.id
            ? {
                ...p,
                submissionCount: (p.submissionCount ?? 0) + 1,
              }
            : p,
        ),
      );
      void insertMynetItem({
        posterId: post.authorUserId,
        type: "inquiry_match",
        title: CURRENT_USER.companyName,
        body: {
          name: CURRENT_USER.companyName,
          category: CURRENT_USER.companyCategory,
          district: CURRENT_USER.district,
          capabilities: CURRENT_USER.capabilities,
          zalo: CURRENT_USER.zalo,
          facebook: CURRENT_USER.facebook,
          verified: CURRENT_USER.verified,
        },
        inquiryRef: post.body.slice(0, 80),
        submitterName: CURRENT_USER.name,
        submitterCompany: CURRENT_USER.companyName,
        isVerified: CURRENT_USER.verified,
      });
      showToast(copy.toast.submitted);
    },
    [showToast],
  );

  const sendProfile = useCallback(
    (post: FeedPost) => {
      setSubmittedIds((prev) => new Set(prev).add(post.id));
      void insertMynetItem({
        posterId: post.authorUserId,
        type: "candidate",
        title: CURRENT_USER.name,
        body: {
          name: CURRENT_USER.name,
          category: CURRENT_USER.companyCategory,
          district: CURRENT_USER.district,
          capabilities: CURRENT_USER.capabilities,
          zalo: CURRENT_USER.zalo,
          facebook: CURRENT_USER.facebook,
          verified: CURRENT_USER.verified,
        },
        inquiryRef: post.body.slice(0, 80),
        submitterName: CURRENT_USER.name,
        submitterCompany: CURRENT_USER.companyName,
        isVerified: CURRENT_USER.verified,
      });
      showToast(copy.toast.profileSent);
    },
    [showToast],
  );

  const addComment = useCallback((postId: string, text: string) => {
    const comment: FeedComment = {
      id: `c-${Date.now()}`,
      authorName: CURRENT_USER.name,
      authorInitials: CURRENT_USER.initials,
      avatarBg: CURRENT_USER.avatarBg,
      avatarColor: CURRENT_USER.avatarColor,
      text,
      timeAgo: copy.time.justNow,
    };
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [...p.comments, comment],
              commentCount: p.commentCount + 1,
            }
          : p,
      ),
    );
  }, []);

  const addPost = useCallback(
    async (label: PostLabel, body: string, groupId?: string) => {
      const group = groups.find((g) => g.id === groupId) ?? groups[0]!;
      const created = await createPost({
        label,
        body,
        groupId: group.id,
        groupName: group.name,
        groupIcon: group.icon,
        authorId: CURRENT_USER.id,
        authorName: CURRENT_USER.name,
        authorInitials: CURRENT_USER.initials,
        avatarBg: CURRENT_USER.avatarBg,
        avatarColor: CURRENT_USER.avatarColor,
        companyName: CURRENT_USER.companyName,
        verified: CURRENT_USER.verified,
      });
      setPosts((prev) => [created, ...prev]);
      showToast(copy.feed.posted);
      return true;
    },
    [groups, showToast],
  );

  const addMemePost = useCallback(
    async (input: MemePostInput) => {
      const created = await createMemePost({
        ...input,
        authorId: CURRENT_USER.id,
        authorName: CURRENT_USER.name,
        authorInitials: CURRENT_USER.initials,
        avatarBg: CURRENT_USER.avatarBg,
        avatarColor: CURRENT_USER.avatarColor,
        companyName: CURRENT_USER.companyName,
        verified: CURRENT_USER.verified,
      });
      setPosts((prev) => [created, ...prev]);
      showToast(copy.feed.posted);
      return true;
    },
    [showToast],
  );

  const value = useMemo(
    () => ({
      user: CURRENT_USER,
      groups,
      posts,
      loading,
      likedIds,
      savedIds,
      submittedIds,
      toast,
      refreshPosts,
      addPost,
      addMemePost,
      toggleLike,
      toggleSave,
      submitCompany,
      sendProfile,
      addComment,
      showToast,
      clearToast,
    }),
    [
      groups,
      posts,
      loading,
      likedIds,
      savedIds,
      submittedIds,
      toast,
      refreshPosts,
      addPost,
      addMemePost,
      toggleLike,
      toggleSave,
      submitCompany,
      sendProfile,
      addComment,
      showToast,
      clearToast,
    ],
  );

  return (
    <FeedContext.Provider value={value}>{children}</FeedContext.Provider>
  );
}

export function useFeed() {
  const ctx = useContext(FeedContext);
  if (!ctx) throw new Error("useFeed must be used within FeedProvider");
  return ctx;
}
