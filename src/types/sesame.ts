export type InstantPhoto = {
  id: string;
  authorId: string;
  authorName: string;
  authorInitials: string;
  avatarBg: string;
  imageUrl: string;
  createdAt: string;
  viewed: boolean;
};

export type FriendStory = {
  id: string;
  authorId: string;
  authorName: string;
  authorInitials: string;
  avatarBg: string;
  imageUrl: string;
  createdAt: string;
  viewed: boolean;
  slides: FriendStorySlide[];
};

export type FriendStorySlide = {
  id: string;
  imageUrl: string;
  caption?: string;
};

export type SesameTabKind = "instant" | "friends" | "dating" | "jobs";

export type ConnectorCategory = "dating" | "part_time" | "full_time" | "b2b";

export type ConnectorQuestion = {
  id: string;
  prompt: string;
  options: { id: string; label: string }[];
  multiSelect?: boolean;
};

export type ConnectorRecommendation = {
  id: string;
  title: string;
  subtitle: string;
  matchScore: number;
  avatarBg: string;
  initials: string;
  tags: string[];
};
