import { supabase, supabaseConfigured } from "./supabase";

const BUCKET = "post-images";

export async function uploadPostImage(
  userId: string,
  photoUri: string,
): Promise<string | null> {
  if (!supabaseConfigured || !supabase) {
    return photoUri;
  }

  const path = `posts/${userId}/${Date.now()}.jpg`;

  try {
    const response = await fetch(photoUri);
    const blob = await response.blob();

    const { error } = await supabase.storage.from(BUCKET).upload(path, blob, {
      contentType: "image/jpeg",
      upsert: false,
    });

    if (error) {
      console.warn("uploadPostImage:", error.message);
      return null;
    }

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
    return data.publicUrl;
  } catch (e) {
    console.warn("uploadPostImage:", e);
    return null;
  }
}
