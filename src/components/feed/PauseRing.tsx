import { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { netnet } from "../../constants/netnetTheme";

type Props = {
  visible: boolean;
};

export function PauseRing({ visible }: Props) {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: visible ? 1 : 0,
      duration: 150,
      useNativeDriver: true,
    }).start();
  }, [visible, opacity]);

  if (!visible) return null;

  return (
    <Animated.View style={[styles.wrap, { opacity }]} pointerEvents="none">
      <View style={styles.ring}>
        <Ionicons name="pause" size={24} color={netnet.text} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 35,
  },
  ring: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: netnet.surface,
    borderWidth: netnet.borderWidth,
    borderColor: netnet.border,
    alignItems: "center",
    justifyContent: "center",
  },
});
