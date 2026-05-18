import { Platform } from "react-native";
import { border, colors, radii } from "./theme";

/** Feed tokens — same cream/ink zine system as the rest of NetNet */
export const netnet = {
  bg: colors.cream,
  surface: colors.surface,
  card: colors.card,
  creamDark: colors.creamDark,
  border: colors.border,
  borderMuted: colors.borderMuted,
  borderTertiary: colors.borderTertiary,
  muted: colors.inkMuted,
  dim: colors.inkFaint,
  dimmer: colors.inkLight,
  text: colors.ink,
  body: colors.bodyText,
  red: colors.red,
  actionBg: colors.creamDark,
  hintBg: colors.surface,
  hintBorder: colors.border,
  progressTrack: colors.borderTertiary,
  progressFill: colors.ink,
  overlay: "rgba(20, 20, 20, 0.55)",
  /** Full-screen post canvas (Minh Trần life-post style) */
  postCanvas: "#1a1520",
  postCanvasText: "#FAF7F0",
  progressTrackDark: "rgba(255,255,255,0.1)",
  progressFillDark: "rgba(255,255,255,0.75)",
  progressH: 2.5,
  autoAdvanceMs: 15000,
  radii,
  borderWidth: border.width,
} as const;

export const mobileLayout = {
  maxWidth: 430,
  wideBreakpoint: 480,
  desktopBg: colors.desktopBg,
  webMinTop: 12,
  minBottom: 8,
  /** Tab row height excluding system safe-area inset (icon slot + label) */
  tabBarContentHeight: 69,
  /** @deprecated use tabBarContentHeight */
  tabBarBase: 69,
  horizontalPad: 14,
  actionStripH: 62,
  videoWidthRatio: 0.72,
  videoMinH: 220,
  videoMaxH: 300,
} as const;

/** Bottom padding for tab bar — respects gesture/home bar on Android & iOS */
export function tabBarBottomInset(safeBottom: number): number {
  let floor =
    Platform.OS === "android"
      ? 20
      : Platform.OS === "ios"
        ? mobileLayout.minBottom
        : mobileLayout.minBottom;

  if (Platform.OS === "web" && typeof window !== "undefined") {
    const narrow =
      window.matchMedia("(max-width: 480px)").matches ||
      window.innerWidth <= mobileLayout.wideBreakpoint;
    if (narrow) floor = Math.max(floor, 20);
  }

  return Math.max(safeBottom, floor);
}

export function tabBarTotalHeight(safeBottom: number): number {
  return mobileLayout.tabBarContentHeight + tabBarBottomInset(safeBottom);
}

/** Sell condition chips — zine label tones */
export const conditionBadge = {
  new: { label: "Mới", bg: colors.label.offering.bg, tc: colors.ink },
  "like-new": { label: "Như mới", bg: colors.label.hiring.bg, tc: colors.ink },
  used: { label: "Đã dùng", bg: colors.label.cofounder.bg, tc: colors.ink },
} as const;

