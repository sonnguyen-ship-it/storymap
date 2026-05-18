import { useRef, useState } from "react";
import {
  Image,
  LayoutChangeEvent,
  PanResponder,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { colors, radii } from "../../constants/theme";
import type { MemeOverlayData } from "../../types/feed";
import { memeTextStyle } from "../../utils/memeTextStyles";

type Props = {
  photoUri: string;
  overlay: MemeOverlayData;
  editing?: boolean;
  variant?: "feed" | "editor" | "compact" | "immersive";
  onOverlayChange?: (patch: Partial<MemeOverlayData>) => void;
};

export function MemeOverlayCanvas({
  photoUri,
  overlay,
  editing = false,
  variant = "editor",
  onOverlayChange,
}: Props) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const dragStart = useRef({ x: overlay.freeX, y: overlay.freeY });

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) setSize({ w: width, h: height });
  };

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () =>
        editing && Boolean(overlay.freeText.trim()),
      onMoveShouldSetPanResponder: () =>
        editing && Boolean(overlay.freeText.trim()),
      onPanResponderGrant: () => {
        dragStart.current = { x: overlay.freeX, y: overlay.freeY };
      },
      onPanResponderMove: (_, g) => {
        if (!size.w || !size.h || !onOverlayChange) return;
        const dx = (g.dx / size.w) * 100;
        const dy = (g.dy / size.h) * 100;
        onOverlayChange({
          freeX: Math.min(92, Math.max(8, dragStart.current.x + dx)),
          freeY: Math.min(92, Math.max(8, dragStart.current.y + dy)),
        });
      },
      onPanResponderRelease: (_, g) => {
        if (!size.w || !size.h || !onOverlayChange) return;
        const dx = (g.dx / size.w) * 100;
        const dy = (g.dy / size.h) * 100;
        dragStart.current = {
          x: Math.min(92, Math.max(8, dragStart.current.x + dx)),
          y: Math.min(92, Math.max(8, dragStart.current.y + dy)),
        };
        onOverlayChange({
          freeX: dragStart.current.x,
          freeY: dragStart.current.y,
        });
      },
    }),
  ).current;

  const freeLeft = `${overlay.freeX}%` as const;
  const freeTop = `${overlay.freeY}%` as const;
  const topSize =
    variant === "compact" ? 11 : variant === "immersive" ? 20 : 22;
  const freeSize =
    variant === "compact"
      ? Math.max(8, Math.round(overlay.freeSize * 0.55))
      : overlay.freeSize;

  return (
    <View
      style={[
        styles.wrap,
        variant === "feed" && styles.wrapFeed,
        variant === "compact" && styles.wrapCompact,
        variant === "immersive" && styles.wrapImmersive,
      ]}
      onLayout={onLayout}
    >
      <Image source={{ uri: photoUri }} style={styles.image} resizeMode="cover" />
      {overlay.topText.trim() ? (
        <View style={styles.topSlot} pointerEvents="none">
          <Text style={memeTextStyle("#FFFFFF", topSize)}>{overlay.topText}</Text>
        </View>
      ) : null}
      {overlay.botText.trim() ? (
        <View style={styles.botSlot} pointerEvents="none">
          <Text style={memeTextStyle("#FFFFFF", topSize)}>{overlay.botText}</Text>
        </View>
      ) : null}
      {overlay.freeText.trim() ? (
        <View
          style={[
            styles.freeSlot,
            { left: freeLeft, top: freeTop },
          ]}
          {...(editing ? pan.panHandlers : {})}
        >
          <Text
            style={[
              memeTextStyle(overlay.freeColor, freeSize, "left"),
              editing && styles.freeEditing,
            ]}
          >
            {overlay.freeText}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: "100%",
    aspectRatio: 1,
    backgroundColor: colors.borderTertiary,
    borderRadius: radii.md,
    overflow: "hidden",
  },
  wrapFeed: {
    borderRadius: 0,
  },
  wrapCompact: {
    width: "100%",
    height: "100%",
    aspectRatio: undefined,
    borderRadius: radii.md,
  },
  wrapImmersive: {
    flex: 1,
    width: "100%",
    height: "100%",
    aspectRatio: undefined,
    borderRadius: 0,
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },
  topSlot: {
    position: "absolute",
    top: 10,
    left: 12,
    right: 12,
    alignItems: "center",
  },
  botSlot: {
    position: "absolute",
    bottom: 10,
    left: 12,
    right: 12,
    alignItems: "center",
  },
  freeSlot: {
    position: "absolute",
    maxWidth: "88%",
    zIndex: 2,
  },
  freeEditing: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "rgba(255,255,255,0.85)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
});
