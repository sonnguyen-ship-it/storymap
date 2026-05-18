import AsyncStorage from "@react-native-async-storage/async-storage";
import type { InstantPhoto } from "../types/sesame";

const viewedInstantKey = (userId: string) => `@sesame/instant-viewed/${userId}`;
const myInstantKey = (userId: string) => `@sesame/my-instant/${userId}`;

export async function loadViewedInstantIds(userId: string): Promise<string[]> {
  const raw = await AsyncStorage.getItem(viewedInstantKey(userId));
  if (!raw) return [];
  try {
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

export async function saveViewedInstantIds(
  userId: string,
  ids: string[],
): Promise<void> {
  await AsyncStorage.setItem(viewedInstantKey(userId), JSON.stringify(ids));
}

export async function loadMyInstantPhotos(userId: string): Promise<InstantPhoto[]> {
  const raw = await AsyncStorage.getItem(myInstantKey(userId));
  if (!raw) return [];
  try {
    return JSON.parse(raw) as InstantPhoto[];
  } catch {
    return [];
  }
}

export async function saveMyInstantPhotos(
  userId: string,
  photos: InstantPhoto[],
): Promise<void> {
  await AsyncStorage.setItem(myInstantKey(userId), JSON.stringify(photos));
}
