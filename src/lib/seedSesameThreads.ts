import { SESAME_TAB_BADGES } from "../constants/sesameTabs";
import { ALL_CONNECTION_SEEDS } from "../data/mockSesameConnections";
import { dmThreadId } from "./threadId";
import type { ChatMessage, ChatThread } from "../types/messages";
import type { SesameTabKind } from "../types/sesame";

export const SESAME_GUEST_OWNER_ID = "sesame-guest";

export function buildAllSesameSeeds(ownerId: string): {
  threads: ChatThread[];
  messagesByThread: Record<string, ChatMessage[]>;
} {
  const threads: ChatThread[] = [];
  const messagesByThread: Record<string, ChatMessage[]> = {};

  for (const seed of ALL_CONNECTION_SEEDS) {
    const id = dmThreadId(ownerId, `${seed.tab}-${seed.otherUserId}`);
    const tabBadge = SESAME_TAB_BADGES[seed.tab];

    threads.push({
      id,
      ownerId,
      otherUserId: seed.otherUserId,
      name: seed.name,
      initials: seed.initials,
      avatarBg: seed.avatarBg,
      avatarColor: seed.avatarColor,
      preview: seed.preview,
      timeAgo: seed.timeAgo,
      tab: seed.tab,
      badgeIcon: seed.badgeIcon ?? tabBadge.icon,
      badgeColor: seed.badgeColor ?? tabBadge.color,
      connectorCategory: seed.connectorCategory,
    });

    const msgs: ChatMessage[] = (seed.seedMessages ?? []).map((m, i) => ({
      id: `${id}-seed-${i}`,
      type: "text" as const,
      text: m.text,
      sentAt: new Date(
        Date.now() - ((seed.seedMessages?.length ?? 1) - i) * 60000,
      ).toISOString(),
      outgoing: m.outgoing,
    }));

    if (msgs.length > 0) {
      messagesByThread[id] = msgs;
    }
  }

  return { threads, messagesByThread };
}

export function threadsNeedReseed(threads: ChatThread[]): boolean {
  return threads.length === 0 || threads.some((t) => !t.tab);
}

export function filterThreadsByTab(
  threads: ChatThread[],
  tab: SesameTabKind,
): ChatThread[] {
  return threads.filter((t) => t.tab === tab);
}
