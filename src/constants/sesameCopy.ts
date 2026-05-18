export const sesameCopy = {
  appName: "Sesame",
  tabs: {
    instant: "Instant",
    friends: "Bạn thân",
    dating: "Hẹn hò",
    jobs: "Việc làm",
  },
  connections: {
    instant: "Kết nối Instant",
    friends: "Tin nhắn",
    dating: "Kết nối hẹn hò",
    jobs: "Kết nối việc làm",
  },
  instant: {
    title: "Locket",
    emptyFriends: "Chưa có ảnh Instant từ bạn bè — chụp gửi đi!",
    capture: "Chụp Instant",
    send: "Gửi",
    viewed: "Đã xem — ảnh biến mất",
    from: (name: string) => `Instant từ ${name}`,
  },
  friends: {
    title: "Bạn thân & Gia đình",
    stories: "Stories",
    messages: "Tin nhắn",
    addStory: "Story của bạn",
    stickers: "Sticker Gen Z",
  },
  dating: {
    title: "Hẹn hò",
    subtitle: "Tìm người phù hợp với bạn",
    survey: "Khảo sát hẹn hò",
    surveySub: "Nhận gợi ý match",
  },
  jobs: {
    title: "Việc làm",
    subtitle: "Part-time · Full-time · B2B",
  },
  connector: {
    submit: "Xem gợi ý",
    loading: "Đang tìm kết nối phù hợp…",
    results: "Gợi ý cho bạn",
  },
} as const;
