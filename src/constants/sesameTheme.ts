/** Apple-inspired light palette — friendly, colorful, modern */
export const sesame = {
  /** System grouped background */
  bg: "#F2F2F7",
  /** Cards, tab bar, nav bars */
  surface: "#FFFFFF",
  card: "#FFFFFF",
  /** Elevated / inset areas */
  fill: "#E5E5EA",
  fillSecondary: "#F2F2F7",
  border: "rgba(60, 60, 67, 0.12)",
  borderStrong: "rgba(60, 60, 67, 0.22)",
  text: "#1C1C1E",
  textSecondary: "#3C3C43",
  muted: "rgba(60, 60, 67, 0.6)",
  accent: "#007AFF",
  accentAlt: "#FF2D55",
  /** iMessage-style bubbles */
  bubbleOutgoing: "#007AFF",
  bubbleOutgoingText: "#FFFFFF",
  bubbleIncoming: "#E9E9EB",
  bubbleIncomingText: "#1C1C1E",
  storyRing: ["#FF9500", "#FF2D55", "#AF52DE"],
  instantRing: "#FF9500",
  connectorDating: "#FF2D55",
  connectorJobs: "#34C759",
  connectorB2b: "#5856D6",
  tabInactive: "rgba(60, 60, 67, 0.45)",
  tabBar: "rgba(255, 255, 255, 0.94)",
  shadow: "rgba(0, 0, 0, 0.08)",
  shadowMedium: "rgba(0, 0, 0, 0.12)",
} as const;

export const sesameRadii = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  pill: 999,
} as const;

export const sesameShadow = {
  card: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  soft: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
} as const;
