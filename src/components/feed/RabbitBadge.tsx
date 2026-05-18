import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { useEffect, useRef } from "react";
import { Ionicons } from "@expo/vector-icons";
import { getTagPillColors } from "../../constants/tagPillColors";
import { netnetFonts, netnetType } from "../../constants/netnetFonts";
import { netnet } from "../../constants/netnetTheme";
import type { RabbitHole } from "../../hooks/useRabbitHole";

type Props = {
  hole: RabbitHole;
  onExit: () => void;
  topOffset?: number;
};

const PILL_BORDER_ON_DARK = "rgba(255, 255, 255, 0.25)";

export function RabbitBadge({ hole, onExit, topOffset = 52 }: Props) {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [hole, opacity]);

  const isTopic = hole.kind === "topic";
  const label = isTopic ? hole.tag.label : hole.name;
  const tone = getTagPillColors(label);

  if (!isTopic) {
    return (
      <Animated.View style={[styles.wrap, { opacity, top: topOffset }]}>
        <View
          style={[
            styles.textPill,
            {
              backgroundColor: tone.bg,
              borderColor: PILL_BORDER_ON_DARK,
            },
          ]}
        >
          <Text
            style={[styles.textPillLabel, { color: tone.fg }]}
            numberOfLines={1}
          >
            {hole.name}
          </Text>
          <Pressable
            onPress={onExit}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Exit filter"
            style={styles.textPillClose}
          >
            <Ionicons name="close" size={14} color={tone.fg} />
          </Pressable>
        </View>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[styles.wrap, { opacity, top: topOffset }]}>
      <View style={styles.badge}>
        <View
          style={[
            styles.topicPill,
            {
              backgroundColor: tone.bg,
              borderColor: PILL_BORDER_ON_DARK,
            },
          ]}
        >
          <View style={[styles.dot, { backgroundColor: tone.fg }]} />
          <Text
            style={[styles.topicPillLabel, { color: tone.fg }]}
            numberOfLines={1}
          >
            {hole.tag.label}
          </Text>
        </View>
        <Pressable
          style={[
            styles.x,
            { backgroundColor: tone.bg, borderColor: PILL_BORDER_ON_DARK },
          ]}
          onPress={onExit}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Exit filter"
        >
          <Ionicons name="close" size={16} color={tone.fg} />
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 90,
  },
  /** Matches InlineBodyText centered pill on dark posts */
  textPill: {
    ...netnetType.pillLarge,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: netnet.radii.pill,
    borderWidth: netnet.borderWidth,
    paddingHorizontal: 9,
    paddingVertical: 2,
    maxWidth: "88%",
  },
  textPillLabel: {
    fontFamily: netnetType.pillLarge.fontFamily,
    fontSize: netnetType.pillLarge.fontSize,
    lineHeight: netnetType.pillLarge.lineHeight,
    letterSpacing: netnetType.pillLarge.letterSpacing,
    maxWidth: 220,
  },
  textPillClose: {
    marginLeft: 2,
    padding: 2,
  },
  badge: {
    flexDirection: "row",
    alignItems: "stretch",
    maxWidth: "88%",
  },
  topicPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingLeft: 12,
    paddingRight: 14,
    paddingVertical: 8,
    borderTopLeftRadius: 24,
    borderBottomLeftRadius: 24,
    borderWidth: netnet.borderWidth,
    borderRightWidth: 0,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  topicPillLabel: {
    fontFamily: netnetFonts.display,
    fontSize: 14,
    maxWidth: 160,
  },
  x: {
    paddingHorizontal: 12,
    justifyContent: "center",
    borderTopRightRadius: 24,
    borderBottomRightRadius: 24,
    borderWidth: netnet.borderWidth,
    borderLeftWidth: 0,
  },
});
