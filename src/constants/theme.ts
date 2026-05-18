export const layout = {
  feedMaxWidth: 600,
  wideBreakpoint: 768,
};

/** Comic-panel corners — not soft corporate radii */
export const radii = {
  sm: 2,
  md: 3,
  lg: 4,
  pill: 999,
};

/** Sticker / panel outline weight */
export const border = {
  width: 1.5,
  hairline: 1,
} as const;

/**
 * Cream & ink — risograph zine, early web, analog print.
 * No corporate blue, no gradients.
 */
export const colors = {
  cream: "#F4F0E6",
  creamDark: "#EBE6DA",
  ink: "#141414",
  /** Post body — slightly softer than pure ink (Threads / IG style) */
  bodyText: "#2C2C2C",
  inkMuted: "#5C5C5C",
  inkLight: "#6B6B6B",
  inkFaint: "#9A958C",
  red: "#C41E1E",
  redDark: "#9E1818",
  bg: "#F4F0E6",
  desktopBg: "#E8E3D8",
  surface: "#FAF7F0",
  card: "#FAF7F0",
  text: "#141414",
  textSecondary: "#4A4A4A",
  textTertiary: "#9A958C", // alias: inkFaint
  border: "#141414",
  borderMuted: "#6B6B6B",
  borderTertiary: "#C9C4B8",
  primary: "#141414",
  primaryMuted: "#6B6B6B",
  primaryBg: "#F4F0E6",
  paper: "#FAF7F0",
  accent: "#C41E1E",
  link: "#141414",
  verified: "#141414",
  like: "#C41E1E",
  capture: "#C41E1E",
  captureRing: "#FAF7F0",
  match: "#141414",
  matchBg: "#EBE6DA",
  success: "#141414",
  successBg: "#E4EDDF",
  warning: "#141414",
  warningBg: "#EDE6CF",
  chipActiveBg: "#141414",
  chipActiveText: "#FAF7F0",
  chipActiveBorder: "#141414",
  chipInactiveBg: "transparent",
  chipInactiveText: "#141414",
  shadow: "#141414",
  label: {
    vendor: { fg: "#141414", bg: "#E4EDDF" },
    partner: { fg: "#141414", bg: "#EDE0E8" },
    cofounder: { fg: "#141414", bg: "#EDE6CF" },
    hiring: { fg: "#141414", bg: "#DDE8DD" },
    openwork: { fg: "#141414", bg: "#E0E4ED" },
    offering: { fg: "#141414", bg: "#F2E8D5" },
    general: { fg: "#141414", bg: "#EBE6DA" },
  },
};

export const type = {
  logo: { fontSize: 24, letterSpacing: -0.5 },
  title: {
    fontSize: 15,
    fontWeight: "700" as const,
    letterSpacing: -0.3,
  },
  body: {
    fontSize: 16,
    lineHeight: 23,
    letterSpacing: 0,
    fontWeight: "400" as const,
  },
  bodySmall: {
    fontSize: 15,
    lineHeight: 21,
    letterSpacing: 0,
    fontWeight: "400" as const,
  },
  caption: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.2,
  },
  micro: {
    fontSize: 10,
    fontWeight: "700" as const,
    letterSpacing: 1.2,
    textTransform: "uppercase" as const,
  },
};
