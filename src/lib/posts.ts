import { MOCK_POSTS } from "../data/mockPosts";
import { DEFAULT_GROUP } from "../data/mockGroups";
import { supabase, supabaseConfigured } from "./supabase";
import { uploadPostImage } from "./uploadPostImage";
import { extractInlineTags } from "../utils/inlineTags";
import { formatTimeAgo } from "../utils/formatTimeAgo";
import type {
  CreateMemePostInput,
  FeedPost,
  MemeOverlayData,
  PostLabel,
  PostType,
} from "../types/feed";
import type { FeedGroup } from "../types/feed";

function parseOverlay(raw: unknown): MemeOverlayData | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const o = raw as Record<string, unknown>;
  return {
    topText: String(o.topText ?? ""),
    botText: String(o.botText ?? ""),
    freeText: String(o.freeText ?? ""),
    freeX: Number(o.freeX ?? 50),
    freeY: Number(o.freeY ?? 50),
    freeSize: Number(o.freeSize ?? 20),
    freeColor: String(o.freeColor ?? "#FFFFFF"),
  };
}

function rowToPost(row: Record<string, unknown>): FeedPost {
  const postType = (row.post_type as PostType) ?? "inquiry";
  const body = String(row.body ?? "");
  return {
    id: String(row.id),
    authorUserId: String(row.author_id ?? ""),
    postType,
    groupId: String(row.group_id ?? DEFAULT_GROUP.id),
    groupName: String(row.group_name ?? DEFAULT_GROUP.name),
    groupIcon: (row.group_icon as FeedGroup["icon"]) ?? DEFAULT_GROUP.icon,
    label: row.label ? (row.label as PostLabel) : undefined,
    authorName: String(row.author_name),
    authorInitials: String(row.author_initials),
    avatarBg: String(row.avatar_bg),
    avatarColor: String(row.avatar_color),
    companyName: String(row.company_name),
    verified: Boolean(row.verified),
    body,
    tags:
      (row.tags as string[])?.length > 0
        ? (row.tags as string[])
        : extractInlineTags(body),
    imageUrl: row.image_url ? String(row.image_url) : undefined,
    imageUrls: Array.isArray(row.image_urls)
      ? (row.image_urls as string[])
      : row.image_url
        ? [String(row.image_url)]
        : undefined,
    overlayData: parseOverlay(row.overlay_data),
    caption: row.caption ? String(row.caption) : undefined,
    timeAgo: formatTimeAgo(String(row.created_at)),
    likes: Number(row.likes ?? 0),
    commentCount: Number(row.comment_count ?? 0),
    comments: [],
    submissionCount: row.submission_count
      ? Number(row.submission_count)
      : undefined,
    createdAt: String(row.created_at),
  };
}

export async function fetchPosts(): Promise<FeedPost[]> {
  if (!supabaseConfigured || !supabase) {
    return [...MOCK_POSTS];
  }

  const { data, error } = await supabase
    .from("feed_posts")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data?.length) {
    return [...MOCK_POSTS];
  }

  return data.map((row) => rowToPost(row));
}

export async function createPost(input: {
  label: PostLabel;
  body: string;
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
}): Promise<FeedPost> {
  const createdAt = new Date().toISOString();
  const local: FeedPost = {
    id: `local-${Date.now()}`,
    authorUserId: input.authorId,
    postType: "inquiry",
    groupId: input.groupId,
    groupName: input.groupName,
    groupIcon: input.groupIcon,
    label: input.label,
    authorName: input.authorName,
    authorInitials: input.authorInitials,
    avatarBg: input.avatarBg,
    avatarColor: input.avatarColor,
    companyName: input.companyName,
    verified: input.verified,
    body: input.body,
    tags: extractInlineTags(input.body),
    timeAgo: "Just now",
    likes: 0,
    commentCount: 0,
    comments: [],
    createdAt,
  };

  if (!supabaseConfigured || !supabase) {
    return local;
  }

  const { data, error } = await supabase
    .from("feed_posts")
    .insert({
      post_type: "inquiry",
      label: input.label,
      body: input.body,
      tags: extractInlineTags(input.body),
      group_id: input.groupId,
      group_name: input.groupName,
      group_icon: input.groupIcon,
      author_id: input.authorId,
      author_name: input.authorName,
      author_initials: input.authorInitials,
      avatar_bg: input.avatarBg,
      avatar_color: input.avatarColor,
      company_name: input.companyName,
      verified: input.verified,
      likes: 0,
      comment_count: 0,
      created_at: createdAt,
    })
    .select()
    .single();

  if (error || !data) {
    return local;
  }

  return rowToPost(data);
}

export async function createMemePost(
  input: CreateMemePostInput,
): Promise<FeedPost> {
  const createdAt = new Date().toISOString();
  let imageUrl =
    (await uploadPostImage(input.authorId, input.photoUri)) ?? input.photoUri;

  const caption = input.caption.trim();
  const tags = extractInlineTags(caption);

  const local: FeedPost = {
    id: `local-meme-${Date.now()}`,
    authorUserId: input.authorId,
    postType: "meme",
    groupId: input.groupId,
    groupName: input.groupName,
    groupIcon: input.groupIcon,
    authorName: input.authorName,
    authorInitials: input.authorInitials,
    avatarBg: input.avatarBg,
    avatarColor: input.avatarColor,
    companyName: input.companyName,
    verified: input.verified,
    body: caption,
    tags,
    imageUrl,
    overlayData: input.overlay,
    caption: caption || undefined,
    timeAgo: "Just now",
    likes: 0,
    commentCount: 0,
    comments: [],
    createdAt,
  };

  if (!supabaseConfigured || !supabase) {
    return local;
  }

  const { data, error } = await supabase
    .from("feed_posts")
    .insert({
      post_type: "meme",
      body: caption,
      tags,
      group_id: input.groupId,
      group_name: input.groupName,
      group_icon: input.groupIcon,
      image_url: imageUrl,
      overlay_data: input.overlay,
      caption: caption || null,
      author_id: input.authorId,
      author_name: input.authorName,
      author_initials: input.authorInitials,
      avatar_bg: input.avatarBg,
      avatar_color: input.avatarColor,
      company_name: input.companyName,
      verified: input.verified,
      likes: 0,
      comment_count: 0,
      created_at: createdAt,
    })
    .select()
    .single();

  if (error || !data) {
    return local;
  }

  return rowToPost(data);
}

export async function insertMynetItem(input: {
  posterId: string;
  type: "inquiry_match" | "candidate";
  title: string;
  body: Record<string, unknown>;
  inquiryRef: string;
  submitterName: string;
  submitterCompany: string;
  isVerified: boolean;
}) {
  if (!supabaseConfigured || !supabase) return;

  await supabase.from("mynet_items").insert({
    user_id: input.posterId,
    type: input.type,
    category: "match",
    title: input.title,
    body: input.body,
    inquiry_ref: input.inquiryRef,
    submitter_name: input.submitterName,
    submitter_company: input.submitterCompany,
    is_verified: input.isVerified,
    created_at: new Date().toISOString(),
  });
}
