import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { MOCK_INSTANT_FROM_FRIENDS } from "../data/mockSesameSocial";
import { useAuth } from "./AuthContext";
import {
  fetchFriendInstantPhotos,
  insertInstantPhoto,
  markInstantViewed,
} from "../lib/instantPhotos";
import {
  loadMyInstantPhotos,
  loadViewedInstantIds,
  saveMyInstantPhotos,
  saveViewedInstantIds,
} from "../lib/sesameStorage";
import { uploadPostImage } from "../lib/uploadPostImage";
import type { InstantPhoto } from "../types/sesame";

type InstantPhotosContextValue = {
  ready: boolean;
  friendPhotos: InstantPhoto[];
  unviewedFriends: InstantPhoto[];
  viewingPhoto: InstantPhoto | null;
  setViewingPhoto: (photo: InstantPhoto | null) => void;
  markViewed: (photoId: string) => Promise<void>;
  captureAndSend: (localUri: string) => Promise<void>;
};

const InstantPhotosContext = createContext<InstantPhotosContextValue | null>(
  null,
);

export function InstantPhotosProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [ready, setReady] = useState(false);
  const [friendPhotos, setFriendPhotos] = useState<InstantPhoto[]>([]);
  const [viewingPhoto, setViewingPhoto] = useState<InstantPhoto | null>(null);
  const [viewedIds, setViewedIds] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setReady(false);
      const viewed = user ? await loadViewedInstantIds(user.id) : [];
      if (cancelled) return;
      setViewedIds(viewed);

      let remote: InstantPhoto[] = [];
      if (user) {
        remote = await fetchFriendInstantPhotos(user.id, viewed);
      }

      const mock = MOCK_INSTANT_FROM_FRIENDS.map((p) => ({
        ...p,
        viewed: viewed.includes(p.id),
      }));

      const merged = remote.length > 0 ? remote : mock;
      setFriendPhotos(
        merged.map((p) => ({ ...p, viewed: viewed.includes(p.id) })),
      );
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const markViewed = useCallback(
    async (photoId: string) => {
      setViewedIds((prev) => {
        if (prev.includes(photoId)) return prev;
        const next = [...prev, photoId];
        if (user) saveViewedInstantIds(user.id, next);
        return next;
      });
      setFriendPhotos((prev) =>
        prev.map((p) => (p.id === photoId ? { ...p, viewed: true } : p)),
      );
      if (user) await markInstantViewed(photoId, user.id);
      setViewingPhoto(null);
    },
    [user],
  );

  const captureAndSend = useCallback(
    async (localUri: string) => {
      if (!user) return;
      let imageUrl = localUri;
      const uploaded = await uploadPostImage(user.id, localUri);
      if (uploaded) imageUrl = uploaded;

      const draft: Omit<InstantPhoto, "id" | "viewed" | "createdAt"> = {
        authorId: user.id,
        authorName: user.name,
        authorInitials: user.initials,
        avatarBg: user.avatarBg,
        imageUrl,
      };

      const remote = await insertInstantPhoto(draft);
      const local: InstantPhoto = {
        id: remote?.id ?? `local-${Date.now()}`,
        ...draft,
        createdAt: new Date().toISOString(),
        viewed: false,
      };

      const mine = await loadMyInstantPhotos(user.id);
      await saveMyInstantPhotos(user.id, [local, ...mine]);
    },
    [user],
  );

  const unviewedFriends = useMemo(
    () => friendPhotos.filter((p) => !p.viewed),
    [friendPhotos],
  );

  const value = useMemo(
    () => ({
      ready,
      friendPhotos,
      unviewedFriends,
      viewingPhoto,
      setViewingPhoto,
      markViewed,
      captureAndSend,
    }),
    [
      ready,
      friendPhotos,
      unviewedFriends,
      viewingPhoto,
      markViewed,
      captureAndSend,
    ],
  );

  return (
    <InstantPhotosContext.Provider value={value}>
      {children}
    </InstantPhotosContext.Provider>
  );
}

export function useInstantPhotos() {
  const ctx = useContext(InstantPhotosContext);
  if (!ctx) {
    throw new Error("useInstantPhotos must be used within InstantPhotosProvider");
  }
  return ctx;
}
