/** Feed poster accounts (public feed — same for all logged-in users). */
export type FeedUser = {
  id: string;
  name: string;
  initials: string;
  avatarColor: string;
  avatarBg: string;
};

export const FEED_USERS: Record<string, FeedUser> = {
  u1: {
    id: "u1",
    name: "Nguyễn Đức",
    initials: "NĐ",
    avatarColor: "#FAF7F0",
    avatarBg: "#3c3489",
  },
  u2: {
    id: "u2",
    name: "Lan Phạm",
    initials: "LP",
    avatarColor: "#FAF7F0",
    avatarBg: "#085041",
  },
  u3: {
    id: "u3",
    name: "Minh Trần",
    initials: "MT",
    avatarColor: "#FAF7F0",
    avatarBg: "#633806",
  },
  u4: {
    id: "u4",
    name: "Huyền Park",
    initials: "HP",
    avatarColor: "#FAF7F0",
    avatarBg: "#712b13",
  },
  u5: {
    id: "u5",
    name: "Khiêm Trần",
    initials: "KT",
    avatarColor: "#FAF7F0",
    avatarBg: "#3c3489",
  },
  u6: {
    id: "u6",
    name: "Duc Tran",
    initials: "DT",
    avatarColor: "#FAF7F0",
    avatarBg: "#085041",
  },
};

export function getFeedUser(userId: string): FeedUser | null {
  return FEED_USERS[userId] ?? null;
}

export function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return (parts[0]![0]! + parts[parts.length - 1]![0]!).toUpperCase();
}
