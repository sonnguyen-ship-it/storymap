import {
  StyleSheet,
  Text,
  type StyleProp,
  type TextStyle,
} from "react-native";
import { colors } from "../constants/theme";
import { netnet } from "../constants/netnetTheme";
import { fonts } from "../constants/fonts";

type Props = {
  size?: number;
  /** White + red on dark post canvas */
  onDark?: boolean;
  style?: StyleProp<TextStyle>;
};

/** Shared metrics on both halves — nested Text does not always inherit fontSize. */
function wordmarkMetrics(size: number): TextStyle {
  return {
    fontFamily: fonts.logo,
    fontSize: size,
    lineHeight: Math.round(size * 1.05),
    letterSpacing: -0.5,
  };
}

export function NetNetLogo({ size = 24, onDark = false, style }: Props) {
  const metrics = wordmarkMetrics(size);
  const firstColor = onDark ? netnet.postCanvasText : colors.ink;

  return (
    <Text style={[styles.root, metrics, style]} accessibilityRole="header">
      <Text style={[metrics, { color: firstColor }]}>Net</Text>
      <Text style={[metrics, { color: colors.red }]}>Net</Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  root: {
    includeFontPadding: false,
  },
});
