export type PostLabel =
  | "vendor"
  | "partner"
  | "cofounder"
  | "hiring"
  | "openwork"
  | "offering"
  | "general";

export type PostType = "meme" | "inquiry" | "general";

export type MemeOverlayData = {
  topText: string;
  botText: string;
  freeText: string;
  freeX: number;
  freeY: number;
  freeSize: number;
  freeColor: string;
};

export const DEFAULT_MEME_OVERLAY: MemeOverlayData = {
  topText: "",
  botText: "",
  freeText: "",
  freeX: 50,
  freeY: 50,
  freeSize: 20,
  freeColor: "#FFFFFF",
};

export type FeedGroup = {
  id: string;
  name: string;
  icon: keyof typeof import("@expo/vector-icons").Ionicons.glyphMap;
};

export type FeedComment = {
  id: string;
  authorName: string;
  authorInitials: string;
  avatarBg: string;
  avatarColor: string;
  text: string;
  timeAgo: string;
};

export type FeedPost = {
  id: string;
  authorUserId: string;
  postType: PostType;
  groupId: string;
  groupName: string;
  groupIcon: FeedGroup["icon"];
  /** Intent label — inquiry posts only */
  label?: PostLabel;
  authorName: string;
  authorInitials: string;
  avatarBg: string;
  avatarColor: string;
  companyName: string;
  verified: boolean;
  /** Inquiry body or general text */
  body: string;
  tags: string[];
  /** Primary / legacy single image */
  imageUrl?: string;
  /** Threads-style photo row (falls back to imageUrl) */
  imageUrls?: string[];
  /** Meme overlay JSON */
  overlayData?: MemeOverlayData;
  /** Meme caption below photo */
  caption?: string;
  timeAgo: string;
  likes: number;
  commentCount: number;
  comments: FeedComment[];
  submissionCount?: number;
  createdAt: string;
};

export type CurrentUser = {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  avatarColor: string;
  companyName: string;
  companyCategory: string;
  verified: boolean;
  district: string;
  capabilities: string[];
  zalo: string;
  facebook: string;
  phone: string;
  staffSize: string;
};

export type CreateMemePostInput = {
  photoUri: string;
  overlay: MemeOverlayData;
  caption: string;
  groupId: string;
  groupName: string;
  groupIcon: FeedGroup["icon"];
  authorId: string;
  authorName: string;
  authorInitials: string;
  avatarBg: string;
  avatarColor: string;
  companyName: string;
  verified: boolean;
};
