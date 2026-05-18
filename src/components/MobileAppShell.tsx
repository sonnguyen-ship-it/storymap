import type { ReactNode } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { MobileFrameProvider, useMobileFrame } from "../context/MobileFrameContext";
import { mobileLayout, netnet } from "../constants/netnetTheme";

type Props = {
  children: ReactNode;
};

function ShellInner({ children }: Props) {
  const { isFramed, frameWidth } = useMobileFrame();

  const column = (
    <View
      style={[
        styles.column,
        isFramed && {
          width: frameWidth,
          maxWidth: mobileLayout.maxWidth,
        },
        !isFramed && styles.columnFullBleed,
      ]}
    >
      <View style={styles.navHost}>{children}</View>
    </View>
  );

  if (!isFramed) {
    return <View style={styles.nativeRoot}>{column}</View>;
  }

  return <View style={styles.outer}>{column}</View>;
}

export function MobileAppShell({ children }: Props) {
  return (
    <MobileFrameProvider>
      <ShellInner>{children}</ShellInner>
    </MobileFrameProvider>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    backgroundColor: mobileLayout.desktopBg,
    alignItems: "center",
    ...Platform.select({
      web: { minHeight: "100dvh" as unknown as number },
      default: {},
    }),
  },
  nativeRoot: {
    flex: 1,
    width: "100%",
    backgroundColor: netnet.postCanvas,
    ...Platform.select({
      web: { minHeight: "100dvh" as unknown as number },
      default: {},
    }),
  },
  column: {
    flex: 1,
    backgroundColor: netnet.postCanvas,
    overflow: "hidden",
    ...Platform.select({
      web: {
        boxShadow: "0 0 32px rgba(20,20,20,0.12)",
        borderLeftWidth: 1,
        borderRightWidth: 1,
        borderColor: "#C9C4B8",
      },
      default: {},
    }),
  },
  columnFullBleed: {
    width: "100%",
    maxWidth: "100%",
    ...Platform.select({
      web: {
        boxShadow: "none",
        borderLeftWidth: 0,
        borderRightWidth: 0,
      },
      default: {},
    }),
  },
  navHost: {
    flex: 1,
    width: "100%",
    position: "relative",
  },
});
