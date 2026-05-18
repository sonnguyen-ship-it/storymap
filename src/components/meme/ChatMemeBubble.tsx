import { StyleSheet, View } from "react-native";
import { MemeOverlayCanvas } from "./MemeOverlayCanvas";
import { border, colors, radii } from "../../constants/theme";
import type { MemeOverlayData } from "../../types/feed";

type Props = {
  photoUri: string;
  overlay: MemeOverlayData;
  outgoing?: boolean;
};

export function ChatMemeBubble({ photoUri, overlay, outgoing }: Props) {
  return (
    <View style={[styles.wrap, outgoing ? styles.outgoing : styles.incoming]}>
      <MemeOverlayCanvas photoUri={photoUri} overlay={overlay} variant="compact" />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: 200,
    height: 200,
    borderWidth: border.width,
    borderColor: colors.border,
    borderRadius: radii.sm,
    overflow: "hidden",
    backgroundColor: colors.creamDark,
  },
  outgoing: {
    alignSelf: "flex-end",
  },
  incoming: {
    alignSelf: "flex-start",
  },
});
