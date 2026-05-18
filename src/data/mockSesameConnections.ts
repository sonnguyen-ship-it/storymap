import type { SesameTabIconName } from "../constants/sesameTabs";
import type { ConnectorCategory, SesameTabKind } from "../types/sesame";

export type ConnectionSeed = {
  otherUserId: string;
  name: string;
  initials: string;
  avatarBg: string;
  avatarColor: string;
  preview: string;
  timeAgo: string;
  tab: SesameTabKind;
  badgeIcon?: SesameTabIconName;
  badgeColor?: string;
  connectorCategory?: ConnectorCategory;
  seedMessages?: { text: string; outgoing: boolean }[];
};

export const MOCK_INSTANT_CONNECTIONS: ConnectionSeed[] = [
  {
    otherUserId: "u-lan",
    name: "Lan Nguyễn",
    initials: "LN",
    avatarBg: "#633806",
    avatarColor: "#FFFFFF",
    preview: "Đã gửi Instant · 2p",
    timeAgo: "2p",
    tab: "instant",
    badgeIcon: "flash",
    seedMessages: [
      { text: "Instant mới nè 📸", outgoing: false },
      { text: "Đẹp quá!", outgoing: true },
    ],
  },
  {
    otherUserId: "u-minh",
    name: "Minh Trần",
    initials: "MT",
    avatarBg: "#085041",
    avatarColor: "#FAF7F0",
    preview: "Chưa xem Instant",
    timeAgo: "12p",
    tab: "instant",
    badgeIcon: "flash",
    seedMessages: [{ text: "Locket time ⏱️", outgoing: false }],
  },
  {
    otherUserId: "u-chi",
    name: "Chi Phạm",
    initials: "CP",
    avatarBg: "#3c3489",
    avatarColor: "#FAF7F0",
    preview: "Instant hôm qua",
    timeAgo: "1g",
    tab: "instant",
    badgeIcon: "flash",
  },
];

export const MOCK_CLOSE_FRIEND_THREADS: ConnectionSeed[] = [
  {
    otherUserId: "u-lan",
    name: "Lan Nguyễn",
    initials: "LN",
    avatarBg: "#633806",
    avatarColor: "#FAF7F0",
    preview: "Peak vcl 🔥",
    timeAgo: "2p",
    tab: "friends",
    badgeIcon: "people",
    seedMessages: [
      { text: "Ê cuối tuần rảnh không?", outgoing: false },
      { text: "Rảnh nè, đi đâu?", outgoing: true },
      { text: "Peak vcl 🔥", outgoing: false },
    ],
  },
  {
    otherUserId: "u-minh",
    name: "Minh Trần",
    initials: "MT",
    avatarBg: "#085041",
    avatarColor: "#FAF7F0",
    preview: "Tối nay đi không?",
    timeAgo: "15p",
    tab: "friends",
    badgeIcon: "people",
    seedMessages: [{ text: "Tối nay đi không?", outgoing: false }],
  },
  {
    otherUserId: "u-family",
    name: "Nhóm Gia đình",
    initials: "GD",
    avatarBg: "#3c3489",
    avatarColor: "#FAF7F0",
    preview: "Mẹ: nhớ ăn cơm",
    timeAgo: "1g",
    tab: "friends",
    badgeIcon: "people",
    seedMessages: [
      { text: "Con về sớm nhé", outgoing: false },
      { text: "Dạ con biết rồi", outgoing: true },
      { text: "Mẹ: nhớ ăn cơm", outgoing: false },
    ],
  },
];

export const MOCK_DATING_CONNECTIONS: ConnectionSeed[] = [
  {
    otherUserId: "u-huong",
    name: "Hương · 26",
    initials: "H",
    avatarBg: "#633806",
    avatarColor: "#FAF7F0",
    preview: "Thích cafe & phim indie",
    timeAgo: "Vừa xong",
    tab: "dating",
    badgeIcon: "heart",
    seedMessages: [
      { text: "Chào bạn, mình thấy profile bạn hay hoạt động ngoài trời ☕", outgoing: false },
      { text: "Ừ mình thích cafe Q1 lắm", outgoing: true },
    ],
  },
  {
    otherUserId: "u-khoa",
    name: "Khoa · 28",
    initials: "K",
    avatarBg: "#085041",
    avatarColor: "#FAF7F0",
    preview: "Outdoor cuối tuần?",
    timeAgo: "1g",
    tab: "dating",
    badgeIcon: "heart",
    seedMessages: [
      { text: "Cuối tuần rảnh đi trek không?", outgoing: false },
    ],
  },
  {
    otherUserId: "u-dating-survey",
    name: "Khảo sát hẹn hò",
    initials: "❤",
    avatarBg: "#4a2a6e",
    avatarColor: "#FAF7F0",
    preview: "Hoàn thành để nhận gợi ý",
    timeAgo: "Mới",
    tab: "dating",
    badgeIcon: "heart",
    connectorCategory: "dating",
    seedMessages: [
      { text: "Trả lời vài câu để Sesame gợi ý người phù hợp nhé!", outgoing: false },
    ],
  },
];

export const MOCK_JOBS_CONNECTIONS: ConnectionSeed[] = [
  {
    otherUserId: "u-job-pt",
    name: "Barista · The Coffee House",
    initials: "BC",
    avatarBg: "#3c3489",
    avatarColor: "#FAF7F0",
    preview: "Ca tối T2–T6 · 70k/h",
    timeAgo: "3g",
    tab: "jobs",
    badgeIcon: "time",
    seedMessages: [
      { text: "Xin chào! Bạn còn tuyển ca tối không ạ?", outgoing: true },
      { text: "Còn ạ, bạn rảnh T2–T6 không?", outgoing: false },
    ],
  },
  {
    otherUserId: "u-job-ft",
    name: "Product Designer · Startup",
    initials: "PD",
    avatarBg: "#712b13",
    avatarColor: "#FAF7F0",
    preview: "Hybrid · 18–25tr",
    timeAgo: "1g",
    tab: "jobs",
    badgeIcon: "briefcase",
    seedMessages: [
      { text: "JD gửi portfolio qua đây được không?", outgoing: false },
    ],
  },
  {
    otherUserId: "u-job-b2b",
    name: "VN Cold Chain Co.",
    initials: "CC",
    avatarBg: "#185FA5",
    avatarColor: "#FAF7F0",
    preview: "Vendor lạnh · verified",
    timeAgo: "2g",
    tab: "jobs",
    badgeIcon: "business",
    seedMessages: [
      { text: "Bên mình cần đối tác logistics lạnh khu vực HCM.", outgoing: false },
      { text: "Mình gửi profile công ty nhé.", outgoing: true },
    ],
  },
];

export const ALL_CONNECTION_SEEDS: ConnectionSeed[] = [
  ...MOCK_INSTANT_CONNECTIONS,
  ...MOCK_CLOSE_FRIEND_THREADS,
  ...MOCK_DATING_CONNECTIONS,
  ...MOCK_JOBS_CONNECTIONS,
];
