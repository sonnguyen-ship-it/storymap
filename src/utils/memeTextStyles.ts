import { Platform, type TextStyle } from "react-native";

/** Impact-style meme text with outline via shadow stack */
export function memeTextStyle(
  color: string,
  fontSize: number,
  align: "center" | "left" = "center",
): TextStyle {
  const base: TextStyle = {
    color,
    fontSize,
    fontWeight: "900",
    textAlign: align,
    fontFamily: Platform.select({
      ios: "Impact",
      android: "sans-serif-black",
      default: "Impact, Haettenschweiler, Arial Black, sans-serif",
    }),
    textTransform: "uppercase",
    letterSpacing: 0.5,
    ...(Platform.OS === "web"
      ? ({
          textShadow:
            "-2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000, 0 0 6px #000",
        } as TextStyle)
      : {
          textShadowColor: "#000",
          textShadowOffset: { width: 0, height: 0 },
          textShadowRadius: 4,
        }),
  };
  return base;
}
