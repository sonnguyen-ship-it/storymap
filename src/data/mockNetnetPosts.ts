import type { Post } from "../types/post";
import { photo } from "./mockPostPhotos";
import { tagsFromBody } from "../utils/postTags";

const CANVAS = "#1a1520";
const now = Date.now();

function lifePost(
  partial: Omit<Post, "type" | "tags" | "bg_color" | "video_url">,
): Post {
  return {
    type: "life",
    video_url: null,
    bg_color: CANVAS,
    tags: tagsFromBody(partial.body),
    ...partial,
  };
}

function sellPost(
  partial: Omit<Post, "type" | "tags" | "bg_color" | "video_url"> & {
    price: string;
  },
): Post {
  return {
    type: "sell",
    video_url: null,
    bg_color: CANVAS,
    tags: tagsFromBody(partial.body),
    ...partial,
  };
}

export const MOCK_NETNET_POSTS: Post[] = [
  sellPost({
    id: "n1",
    author_id: "u1",
    author_name: "Nguyễn Đức",
    author_initials: "NĐ",
    author_avatar_color: "#3c3489",
    author_verified: true,
    author_ctx: "Logistics · Hà Nội · 2 giờ",
    author_echo_tier: "gold",
    thumbnail_url: photo("macbookM2"),
    body: "Bán /MacBook M2 14 inch còn bảo hành Apple VN — máy zin, giao tại /Cầu Giấy.",
    person_tags: [],
    price: "28.000.000 ₫",
    condition: "like-new",
    district: "Cầu Giấy",
    saved: false,
    created_at: new Date(now - 2 * 3600000).toISOString(),
  }),
  lifePost({
    id: "n2",
    author_id: "u2",
    author_name: "Lan Phạm",
    author_initials: "LP",
    author_avatar_color: "#085041",
    author_verified: true,
    author_ctx: "Nội thất · Bình Dương · 45 phút",
    author_echo_tier: "silver",
    thumbnail_url: photo("sofaFactory"),
    body: "Xưởng mình vừa ra lô ghế sofa — ai cần mẫu /OEM ping em trong ngày nhé.",
    person_tags: [],
    price: null,
    condition: null,
    district: null,
    saved: false,
    created_at: new Date(now - 45 * 60000).toISOString(),
  }),
  lifePost({
    id: "n3",
    author_id: "u3",
    author_name: "Minh Trần",
    author_initials: "MT",
    author_avatar_color: "#633806",
    author_verified: false,
    author_ctx: "Startup · TP.HCM · 1 giờ",
    author_echo_tier: "bronze",
    thumbnail_url: photo("cafeThaoDien"),
    body: "Hôm nay team ship xong sprint — ai ở /Thảo Điền tối nay /cafe không?",
    person_tags: [],
    price: null,
    condition: null,
    district: null,
    saved: false,
    created_at: new Date(now - 3600000).toISOString(),
  }),
  lifePost({
    id: "n4",
    author_id: "u4",
    author_name: "Huyền Park",
    author_initials: "HP",
    author_avatar_color: "#712b13",
    author_verified: true,
    author_ctx: "Nhập khẩu · Hà Nội · 3 giờ",
    author_echo_tier: "diamond",
    thumbnail_url: photo("portContainers"),
    body: "Đang tìm forwarder ổn lane Hàn → VN — ai làm /Import /Logistics có kinh nghiệm ping em nhé.",
    person_tags: [],
    price: null,
    condition: null,
    district: null,
    saved: false,
    created_at: new Date(now - 3 * 3600000).toISOString(),
  }),
  lifePost({
    id: "n5",
    author_id: "u5",
    author_name: "Khiêm Trần",
    author_initials: "KT",
    author_avatar_color: "#3c3489",
    author_verified: false,
    author_ctx: "Freight · Hải Phòng · 20 phút",
    author_echo_tier: null,
    thumbnail_url: photo("cargoShip"),
    body: "Cut-off tuần này Busan → HCM — còn slot /LCL, chứng từ gọn. Ai cần inbox.",
    person_tags: [],
    price: null,
    condition: null,
    district: null,
    saved: false,
    created_at: new Date(now - 20 * 60000).toISOString(),
  }),
  sellPost({
    id: "n6",
    author_id: "u6",
    author_name: "Duc Tran",
    author_initials: "DT",
    author_avatar_color: "#085041",
    author_verified: true,
    author_ctx: "B2B · Đà Nẵng · 5 giờ",
    author_echo_tier: "silver",
    thumbnail_url: photo("woodPallets"),
    body: "Thanh lý pallet gỗ chuẩn EU — lô 200 chiếc, nhận tại /Đà Nẵng.",
    person_tags: [],
    price: "45.000 ₫/cái",
    condition: "used",
    district: "Liên Chiểu",
    saved: false,
    created_at: new Date(now - 5 * 3600000).toISOString(),
  }),
];
