import { supabase, supabaseConfigured } from "./supabase";
import type { InstantPhoto } from "../types/sesame";

export async function fetchFriendInstantPhotos(
  viewerId: string,
  viewedIds: string[],
): Promise<InstantPhoto[]> {
  if (!supabaseConfigured || !supabase) return [];

  const { data, error } = await supabase
    .from("instant_photos")
    .select("*")
    .neq("author_id", viewerId)
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false })
    .limit(20);

  if (error || !data) return [];

  return data.map((row) => ({
    id: row.id,
    authorId: row.author_id,
    authorName: row.author_name,
    authorInitials: row.author_initials,
    avatarBg: row.avatar_bg,
    imageUrl: row.image_url,
    createdAt: row.created_at,
    viewed: viewedIds.includes(row.id),
  }));
}

export async function insertInstantPhoto(
  photo: Omit<InstantPhoto, "id" | "viewed" | "createdAt">,
): Promise<InstantPhoto | null> {
  if (!supabaseConfigured || !supabase) return null;

  const { data, error } = await supabase
    .from("instant_photos")
    .insert({
      author_id: photo.authorId,
      author_name: photo.authorName,
      author_initials: photo.authorInitials,
      avatar_bg: photo.avatarBg,
      image_url: photo.imageUrl,
    })
    .select()
    .single();

  if (error || !data) return null;

  return {
    id: data.id,
    authorId: data.author_id,
    authorName: data.author_name,
    authorInitials: data.author_initials,
    avatarBg: data.avatar_bg,
    imageUrl: data.image_url,
    createdAt: data.created_at,
    viewed: false,
  };
}

export async function markInstantViewed(
  photoId: string,
  viewerId: string,
): Promise<void> {
  if (!supabaseConfigured || !supabase) return;
  await supabase.from("instant_photo_views").upsert({
    photo_id: photoId,
    viewer_id: viewerId,
  });
}
