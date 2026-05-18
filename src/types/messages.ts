import type { MemeOverlayData } from "./feed";
import type { ConnectorCategory, SesameTabKind } from "./sesame";
import type { SesameTabIconName } from "../constants/sesameTabs";

export type ChatThread = {
  id: string;
  /** Logged-in user's id */
  ownerId: string;
  /** Other participant (feed user or real account) */
  otherUserId: string;
  name: string;
  initials: string;
  avatarBg: string;
  avatarColor: string;
  preview: string;
  timeAgo: string;
  /** Which Sesame tab owns this connection */
  tab: SesameTabKind;
  /** Badge on avatar; defaults from tab if omitted */
  badgeIcon?: SesameTabIconName;
  badgeColor?: string;
  /** Opens connector questionnaire for jobs/dating flows */
  connectorCategory?: ConnectorCategory;
};

export type ChatMessage =
  | {
      id: string;
      type: "text";
      text: string;
      sentAt: string;
      outgoing: boolean;
    }
  | {
      id: string;
      type: "photo";
      photoUri: string;
      sentAt: string;
      outgoing: boolean;
    }
  | {
      id: string;
      type: "meme";
      photoUri: string;
      overlay: MemeOverlayData;
      sentAt: string;
      outgoing: boolean;
    }
  | {
      id: string;
      type: "sticker";
      label: string;
      display: string;
      bg: string;
      sentAt: string;
      outgoing: boolean;
    };

export type MemeTemplate = {
  id: string;
  label: string;
  imageUrl: string;
  overlay: MemeOverlayData;
};

export type ThreadParticipant = {
  userId: string;
  name: string;
  initials: string;
  avatarColor: string;
  avatarBg: string;
};
