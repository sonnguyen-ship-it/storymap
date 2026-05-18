export type PostType = "video" | "sell" | "life" | "text";

export type TagCategory =
  | "industry"
  | "tech"
  | "work"
  | "sell"
  | "location"
  | "find";

export type EchoTier = "bronze" | "silver" | "gold" | "diamond";

export type SellCondition = "new" | "like-new" | "used";

export interface Tag {
  label: string;
  category: TagCategory;
  /** Character index where tag starts in body */
  position: number;
}

export interface PersonTag {
  user_id: string;
  name: string;
  initials: string;
  avatar_color: string;
  position: number;
}

export interface Post {
  id: string;
  type: PostType;
  author_id: string;
  author_name: string;
  author_initials: string;
  author_avatar_color: string;
  author_verified: boolean;
  author_ctx: string;
  author_echo_tier: EchoTier | null;

  video_url: string | null;
  thumbnail_url: string | null;

  body: string;
  tags: Tag[];
  person_tags: PersonTag[];

  price: string | null;
  condition: SellCondition | null;
  district: string | null;

  bg_color: string | null;

  /** True when another user reviews this person's service/product */
  is_review?: boolean;
  review_target_id?: string;
  review_target_name?: string;
  /** Short label: dịch vụ logistics, sản phẩm, xưởng sofa… */
  review_subject?: string;
  rating?: number;

  saved: boolean;
  created_at: string;
}
