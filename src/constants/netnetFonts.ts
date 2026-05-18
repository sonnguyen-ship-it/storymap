import { fonts } from "./fonts";
import { type } from "./theme";

/** Vietnamese-first typography — generous line height, minimal tight tracking */
export const netnetFonts = {
  logo: fonts.logo,
  display: fonts.display,
  ui: fonts.body,
  uiMedium: fonts.medium,
  semiBold: fonts.display,
} as const;

export const netnetType = {
  logo: {
    fontFamily: fonts.logo,
    fontSize: 17,
    letterSpacing: 0,
  },
  body: {
    ...type.body,
    fontFamily: fonts.body,
    lineHeight: 24,
    letterSpacing: 0,
    color: undefined,
  },
  bodySmall: {
    ...type.bodySmall,
    fontFamily: fonts.body,
    lineHeight: 22,
    letterSpacing: 0,
  },
  caption: {
    fontFamily: fonts.body,
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 0,
  },
  micro: {
    fontFamily: fonts.medium,
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 0.4,
    textTransform: "uppercase" as const,
  },
  centeredPost: {
    fontFamily: fonts.display,
    fontSize: 21,
    lineHeight: 32,
    letterSpacing: 0,
  },
  pill: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 18,
    letterSpacing: 0,
  },
  pillLarge: {
    fontFamily: fonts.medium,
    fontSize: 17,
    lineHeight: 24,
    letterSpacing: 0,
  },
} as const;
