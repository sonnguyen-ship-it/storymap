import type { ComponentProps } from "react";
import type { Ionicons } from "@expo/vector-icons";
import type { SesameTabKind } from "../types/sesame";

export type SesameTabIconName = ComponentProps<typeof Ionicons>["name"];

/** iOS system–style tab accents */
export const SESAME_TAB_COLORS: Record<SesameTabKind, string> = {
  instant: "#FF9500",
  friends: "#007AFF",
  dating: "#FF2D55",
  jobs: "#34C759",
};

export const SESAME_TAB_TINTS: Record<SesameTabKind, string> = {
  instant: "rgba(255, 149, 0, 0.14)",
  friends: "rgba(0, 122, 255, 0.12)",
  dating: "rgba(255, 45, 85, 0.12)",
  jobs: "rgba(52, 199, 89, 0.12)",
};

export const SESAME_TAB_BADGES: Record<
  SesameTabKind,
  { color: string; icon: SesameTabIconName; iconOnBadge: string }
> = {
  instant: {
    color: SESAME_TAB_COLORS.instant,
    icon: "flash",
    iconOnBadge: "#FFFFFF",
  },
  friends: {
    color: SESAME_TAB_COLORS.friends,
    icon: "people",
    iconOnBadge: "#FFFFFF",
  },
  dating: {
    color: SESAME_TAB_COLORS.dating,
    icon: "heart",
    iconOnBadge: "#FFFFFF",
  },
  jobs: {
    color: SESAME_TAB_COLORS.jobs,
    icon: "briefcase",
    iconOnBadge: "#FFFFFF",
  },
};

export const SESAME_BOTTOM_TAB_META: Record<
  "Instant" | "Friends" | "Dating" | "Jobs",
  {
    label: string;
    icon: SesameTabIconName;
    iconFocused: SesameTabIconName;
    color: string;
  }
> = {
  Instant: {
    label: "Instant",
    icon: "flash-outline",
    iconFocused: "flash",
    color: SESAME_TAB_COLORS.instant,
  },
  Friends: {
    label: "Bạn thân",
    icon: "people-outline",
    iconFocused: "people",
    color: SESAME_TAB_COLORS.friends,
  },
  Dating: {
    label: "Hẹn hò",
    icon: "heart-outline",
    iconFocused: "heart",
    color: SESAME_TAB_COLORS.dating,
  },
  Jobs: {
    label: "Việc làm",
    icon: "briefcase-outline",
    iconFocused: "briefcase",
    color: SESAME_TAB_COLORS.jobs,
  },
};
