import type { FriendStory, InstantPhoto } from "../types/sesame";

const now = Date.now();

export const MOCK_INSTANT_FROM_FRIENDS: InstantPhoto[] = [
  {
    id: "inst-1",
    authorId: "u-lan",
    authorName: "Lan Nguyễn",
    authorInitials: "LN",
    avatarBg: "#633806",
    imageUrl: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=80",
    createdAt: new Date(now - 3600000).toISOString(),
    viewed: false,
  },
  {
    id: "inst-2",
    authorId: "u-minh",
    authorName: "Minh Trần",
    authorInitials: "MT",
    avatarBg: "#085041",
    imageUrl: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=400&q=80",
    createdAt: new Date(now - 7200000).toISOString(),
    viewed: false,
  },
];

export const MOCK_FRIEND_STORIES: FriendStory[] = [
  {
    id: "story-lan",
    authorId: "u-lan",
    authorName: "Lan",
    authorInitials: "LN",
    avatarBg: "#633806",
    imageUrl: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=400&q=80",
    createdAt: new Date(now - 1800000).toISOString(),
    viewed: false,
    slides: [
      {
        id: "s1",
        imageUrl: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80",
        caption: "Đi cf không mn 🧋",
      },
      {
        id: "s2",
        imageUrl: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80",
      },
    ],
  },
  {
    id: "story-minh",
    authorId: "u-minh",
    authorName: "Minh",
    authorInitials: "MT",
    avatarBg: "#085041",
    imageUrl: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=400&q=80",
    createdAt: new Date(now - 5400000).toISOString(),
    viewed: false,
    slides: [
      {
        id: "s1",
        imageUrl: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&q=80",
        caption: "Peak vcl concert đêm qua",
      },
    ],
  },
  {
    id: "story-family",
    authorId: "u-me",
    authorName: "Gia đình",
    authorInitials: "GD",
    avatarBg: "#3c3489",
    imageUrl: "https://images.unsplash.com/photo-1511895426328-dc8714191300?w=400&q=80",
    createdAt: new Date(now - 900000).toISOString(),
    viewed: true,
    slides: [
      {
        id: "s1",
        imageUrl: "https://images.unsplash.com/photo-1511895426328-dc8714191300?w=800&q=80",
        caption: "Cuối tuần về quê 🏡",
      },
    ],
  },
];
