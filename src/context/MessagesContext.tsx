import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { copy } from "../constants/copy";
import { useAuth } from "./AuthContext";
import { loadMessagesStore, saveMessagesStore } from "../lib/authStorage";
import {
  SESAME_GUEST_OWNER_ID,
  buildAllSesameSeeds,
  filterThreadsByTab,
  threadsNeedReseed,
} from "../lib/seedSesameThreads";
import { SESAME_TAB_BADGES } from "../constants/sesameTabs";
import type { SesameTabKind } from "../types/sesame";
import { dmThreadId } from "../lib/threadId";
import type { ChatMessage, ChatThread, ThreadParticipant } from "../types/messages";
import type { MemeOverlayData } from "../types/feed";

type MessagesContextValue = {
  ready: boolean;
  threads: ChatThread[];
  getThreadsForTab: (tab: SesameTabKind) => ChatThread[];
  getMessages: (threadId: string) => ChatMessage[];
  getOrCreateThread: (participant: ThreadParticipant) => string;
  sendText: (threadId: string, text: string) => void;
  sendPhoto: (threadId: string, photoUri: string) => void;
  sendMeme: (
    threadId: string,
    photoUri: string,
    overlay: MemeOverlayData,
  ) => void;
  sendSticker: (
    threadId: string,
    sticker: { label: string; display: string; bg: string },
  ) => void;
};

const MessagesContext = createContext<MessagesContextValue | null>(null);

function previewForMessage(msg: ChatMessage): string {
  if (msg.type === "text") return msg.text;
  if (msg.type === "photo") return copy.messages.previewPhoto;
  if (msg.type === "sticker") return msg.display;
  return copy.messages.previewMeme;
}

export function MessagesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [ready, setReady] = useState(false);
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [messagesByThread, setMessagesByThread] = useState<
    Record<string, ChatMessage[]>
  >({});
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;
    setReady(false);
    const ownerId = user?.id ?? SESAME_GUEST_OWNER_ID;

    (async () => {
      const store = await loadMessagesStore(ownerId);
      if (cancelled) return;

      if (threadsNeedReseed(store.threads)) {
        const seeded = buildAllSesameSeeds(ownerId);
        setThreads(seeded.threads);
        setMessagesByThread(seeded.messagesByThread);
      } else {
        setThreads(store.threads);
        setMessagesByThread(store.messagesByThread);
      }
      setReady(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  useEffect(() => {
    if (!ready) return;
    const ownerId = user?.id ?? SESAME_GUEST_OWNER_ID;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      saveMessagesStore(ownerId, { threads, messagesByThread });
    }, 300);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [user?.id, ready, threads, messagesByThread]);

  const getThreadsForTab = useCallback(
    (tab: SesameTabKind) => filterThreadsByTab(threads, tab),
    [threads],
  );

  const getMessages = useCallback(
    (threadId: string) => messagesByThread[threadId] ?? [],
    [messagesByThread],
  );

  const updateThreadPreview = useCallback((threadId: string, msg: ChatMessage) => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? { ...t, preview: previewForMessage(msg), timeAgo: copy.messages.justNow }
          : t,
      ),
    );
  }, []);

  const getOrCreateThread = useCallback(
    (participant: ThreadParticipant): string => {
      const ownerId = user?.id ?? SESAME_GUEST_OWNER_ID;
      if (participant.userId === ownerId) return "";

      const id = dmThreadId(ownerId, participant.userId);
      setThreads((prev) => {
        if (prev.some((t) => t.id === id)) return prev;
        const thread: ChatThread = {
          id,
          ownerId,
          otherUserId: participant.userId,
          name: participant.name,
          initials: participant.initials,
          avatarBg: participant.avatarBg,
          avatarColor: participant.avatarColor,
          preview: copy.messages.newThread,
          timeAgo: copy.messages.justNow,
          tab: "friends",
          badgeIcon: SESAME_TAB_BADGES.friends.icon,
          badgeColor: SESAME_TAB_BADGES.friends.color,
        };
        return [thread, ...prev];
      });
      setMessagesByThread((prev) => {
        if (prev[id]) return prev;
        return { ...prev, [id]: [] };
      });
      return id;
    },
    [user],
  );

  const sendText = useCallback(
    (threadId: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const msg: ChatMessage = {
        id: `msg-${Date.now()}`,
        type: "text",
        text: trimmed,
        sentAt: new Date().toISOString(),
        outgoing: true,
      };
      setMessagesByThread((prev) => ({
        ...prev,
        [threadId]: [...(prev[threadId] ?? []), msg],
      }));
      updateThreadPreview(threadId, msg);
    },
    [updateThreadPreview],
  );

  const sendPhoto = useCallback(
    (threadId: string, photoUri: string) => {
      const msg: ChatMessage = {
        id: `photo-${Date.now()}`,
        type: "photo",
        photoUri,
        sentAt: new Date().toISOString(),
        outgoing: true,
      };
      setMessagesByThread((prev) => ({
        ...prev,
        [threadId]: [...(prev[threadId] ?? []), msg],
      }));
      updateThreadPreview(threadId, msg);
    },
    [updateThreadPreview],
  );

  const sendMeme = useCallback(
    (threadId: string, photoUri: string, overlay: MemeOverlayData) => {
      const msg: ChatMessage = {
        id: `meme-${Date.now()}`,
        type: "meme",
        photoUri,
        overlay,
        sentAt: new Date().toISOString(),
        outgoing: true,
      };
      setMessagesByThread((prev) => ({
        ...prev,
        [threadId]: [...(prev[threadId] ?? []), msg],
      }));
      updateThreadPreview(threadId, msg);
    },
    [updateThreadPreview],
  );

  const sendSticker = useCallback(
    (
      threadId: string,
      sticker: { label: string; display: string; bg: string },
    ) => {
      const msg: ChatMessage = {
        id: `sticker-${Date.now()}`,
        type: "sticker",
        label: sticker.label,
        display: sticker.display,
        bg: sticker.bg,
        sentAt: new Date().toISOString(),
        outgoing: true,
      };
      setMessagesByThread((prev) => ({
        ...prev,
        [threadId]: [...(prev[threadId] ?? []), msg],
      }));
      updateThreadPreview(threadId, msg);
    },
    [updateThreadPreview],
  );

  const value = useMemo(
    () => ({
      ready,
      threads,
      getThreadsForTab,
      getMessages,
      getOrCreateThread,
      sendText,
      sendPhoto,
      sendMeme,
      sendSticker,
    }),
    [
      ready,
      threads,
      getThreadsForTab,
      getMessages,
      getOrCreateThread,
      sendText,
      sendPhoto,
      sendMeme,
      sendSticker,
    ],
  );

  return (
    <MessagesContext.Provider value={value}>{children}</MessagesContext.Provider>
  );
}

export function useMessages() {
  const ctx = useContext(MessagesContext);
  if (!ctx) throw new Error("useMessages must be used within MessagesProvider");
  return ctx;
}
