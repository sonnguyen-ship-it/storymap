import type { ReactNode } from "react";
import { Platform, StyleSheet, useWindowDimensions, View } from "react-native";
import { colors, layout } from "../constants/theme";

type Props = {
  children: ReactNode;
};

export function NarrowFeedShell({ children }: Props) {
  const { width } = useWindowDimensions();
  const useColumn =
    Platform.OS === "web" || width >= layout.wideBreakpoint;

  if (!useColumn) {
    return <View style={styles.mobileRoot}>{children}</View>;
  }

  return (
    <View style={styles.desktopOuter}>
      <View style={styles.desktopColumn}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  mobileRoot: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  desktopOuter: {
    flex: 1,
    backgroundColor: colors.desktopBg,
    alignItems: "center",
    ...Platform.select({
      web: { minHeight: "100vh" as unknown as number },
      default: {},
    }),
  },
  desktopColumn: {
    flex: 1,
    width: "100%",
    maxWidth: layout.feedMaxWidth,
    backgroundColor: colors.surface,
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    ...Platform.select({
      web: { minHeight: "100vh" as unknown as number },
      default: {},
    }),
  },
});
