/**
 * Syne ExtraBold — NetNet wordmark (both "Net" halves use the same face).
 * Be Vietnam Pro — feed body and UI (Vietnamese diacritics).
 */
export const fonts = {
  logo: "Syne_800ExtraBold",
  /** Same as logo — accent is color only, not a second typeface */
  logoAccent: "Syne_800ExtraBold",
  display: "BeVietnamPro_600SemiBold",
  body: "BeVietnamPro_400Regular",
  medium: "BeVietnamPro_500Medium",
  /** @deprecated alias — use medium */
  condensed: "BeVietnamPro_500Medium",
} as const;
