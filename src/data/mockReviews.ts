import type { Post } from "../types/post";
import { photo } from "./mockPostPhotos";
import { tagsFromBody } from "../utils/postTags";

const CANVAS = "#1a1520";
const now = Date.now();

function review(
  partial: Omit<
    Post,
    | "type"
    | "tags"
    | "bg_color"
    | "video_url"
    | "is_review"
    | "price"
    | "condition"
    | "district"
    | "person_tags"
  > & {
    review_target_id: string;
    review_target_name: string;
    review_subject: string;
    rating: number;
  },
): Post {
  return {
    type: "life",
    video_url: null,
    bg_color: CANVAS,
    is_review: true,
    person_tags: [],
    price: null,
    condition: null,
    district: null,
    tags: tagsFromBody(partial.body),
    ...partial,
  };
}

/** Reviews written by other users about a person's service or product */
export const MOCK_REVIEWS: Post[] = [
  // Nguyễn Đức — logistics / freight
  review({
    id: "r-u1-1",
    author_id: "u2",
    author_name: "Lan Phạm",
    author_initials: "LP",
    author_avatar_color: "#085041",
    author_verified: true,
    author_ctx: "Nội thất · Bình Dương · 1 tuần",
    author_echo_tier: "silver",
    review_target_id: "u1",
    review_target_name: "Nguyễn Đức",
    review_subject: "Dịch vụ logistics",
    rating: 5,
    thumbnail_url: photo("portContainers"),
    body: "Book anh Đức 3 chuyến /Logistics — HCM → Hà Nội, giao đúng hẹn, chứng từ gọn, rep nhanh. Sẽ tiếp tục dùng.",
    saved: false,
    created_at: new Date(now - 7 * 86400000).toISOString(),
  }),
  review({
    id: "r-u1-2",
    author_id: "u4",
    author_name: "Huyền Park",
    author_initials: "HP",
    author_avatar_color: "#712b13",
    author_verified: true,
    author_ctx: "Nhập khẩu · Hà Nội · 2 tuần",
    author_echo_tier: "diamond",
    review_target_id: "u1",
    review_target_name: "Nguyễn Đức",
    review_subject: "Forwarder Hàn → VN",
    rating: 4,
    thumbnail_url: photo("cargoShip"),
    body: "Làm lane /Import Incheon → HCM qua team anh — giá ổn, cập nhật tracking rõ. Lần đầu hơi chậm paperwork.",
    saved: false,
    created_at: new Date(now - 12 * 86400000).toISOString(),
  }),
  review({
    id: "r-u1-3",
    author_id: "u5",
    author_name: "Khiêm Trần",
    author_initials: "KT",
    author_avatar_color: "#3c3489",
    author_verified: false,
    author_ctx: "Freight · Hải Phòng · 3 ngày",
    author_echo_tier: null,
    review_target_id: "u1",
    review_target_name: "Nguyễn Đức",
    review_subject: "Dịch vụ LCL",
    rating: 5,
    thumbnail_url: photo("portContainers"),
    body: "Slot /LCL — Busan về Hải Phòng gấp, anh Đức book nhanh, không drama. Recommend cho hàng nhỏ.",
    saved: false,
    created_at: new Date(now - 3 * 86400000).toISOString(),
  }),

  // Lan Phạm — furniture / OEM
  review({
    id: "r-u2-1",
    author_id: "u6",
    author_name: "Duc Tran",
    author_initials: "DT",
    author_avatar_color: "#085041",
    author_verified: true,
    author_ctx: "B2B · Đà Nẵng · 5 ngày",
    author_echo_tier: "silver",
    review_target_id: "u2",
    review_target_name: "Lan Phạm",
    review_subject: "Xưởng sofa OEM",
    rating: 5,
    thumbnail_url: photo("sofaProduct"),
    body: "Lấy mẫu ghế sofa /Furniture — form đẹp, đúng spec, giao mẫu trong 48h. Team chị Lan support nhiệt.",
    saved: false,
    created_at: new Date(now - 5 * 86400000).toISOString(),
  }),
  review({
    id: "r-u2-2",
    author_id: "u3",
    author_name: "Minh Trần",
    author_initials: "MT",
    author_avatar_color: "#633806",
    author_verified: false,
    author_ctx: "Startup · TP.HCM · 2 tuần",
    author_echo_tier: "bronze",
    review_target_id: "u2",
    review_target_name: "Lan Phạm",
    review_subject: "Sản phẩm nội thất",
    rating: 4,
    thumbnail_url: photo("sofaFactory"),
    body: "Đặt bàn họp /OEM — chất liệu ổn, giá xưởng hợp lý. Cần cải thiện thêm option màu vỏ.",
    saved: false,
    created_at: new Date(now - 10 * 86400000).toISOString(),
  }),

  // Minh Trần
  review({
    id: "r-u3-1",
    author_id: "u2",
    author_name: "Lan Phạm",
    author_initials: "LP",
    author_avatar_color: "#085041",
    author_verified: true,
    author_ctx: "Nội thất · Bình Dương · 4 ngày",
    author_echo_tier: "silver",
    review_target_id: "u3",
    review_target_name: "Minh Trần",
    review_subject: "Hợp tác sprint",
    rating: 5,
    thumbnail_url: photo("startupOffice"),
    body: "Làm việc với team /Startup Minh — ship đúng cam kết, communicate rõ. Dễ làm việc.",
    saved: false,
    created_at: new Date(now - 4 * 86400000).toISOString(),
  }),

  // Huyền Park — import consulting
  review({
    id: "r-u4-1",
    author_id: "u1",
    author_name: "Nguyễn Đức",
    author_initials: "NĐ",
    author_avatar_color: "#3c3489",
    author_verified: true,
    author_ctx: "Logistics · Hà Nội · 1 tuần",
    author_echo_tier: "gold",
    review_target_id: "u4",
    review_target_name: "Huyền Park",
    review_subject: "Tư vấn nhập khẩu",
    rating: 4,
    thumbnail_url: photo("logisticsOffice"),
    body: "Chị Huyền tư vấn /Import mỹ phẩm — checklist rõ, giảm rủi ro hải quan. Hẹn call đúng giờ.",
    saved: false,
    created_at: new Date(now - 6 * 86400000).toISOString(),
  }),

  // Nguyễn Đức — MacBook sell listing (product review)
  review({
    id: "r-u1-4",
    author_id: "u6",
    author_name: "Duc Tran",
    author_initials: "DT",
    author_avatar_color: "#085041",
    author_verified: true,
    author_ctx: "B2B · Đà Nẵng · 1 ngày",
    author_echo_tier: "silver",
    review_target_id: "u1",
    review_target_name: "Nguyễn Đức",
    review_subject: "MacBook M2 đã mua",
    rating: 5,
    thumbnail_url: photo("macbookM2"),
    body: "Mua /MacBook M2 của anh Đức — máy zin, đúng mô tả, giao tận nơi /Cầu Giấy. Uy tín.",
    saved: false,
    created_at: new Date(now - 86400000).toISOString(),
  }),
];
