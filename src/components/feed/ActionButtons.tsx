import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { netnet } from "../../constants/netnetTheme";
import { netnetFonts } from "../../constants/netnetFonts";

type Props = {
  saved: boolean;
  onSave: () => void;
  onMessage: () => void;
  onNext: () => void;
  layout?: "strip" | "floating";
  onDark?: boolean;
};

export function ActionButtons({
  saved,
  onSave,
  onMessage,
  onNext,
  layout = "strip",
  onDark = false,
}: Props) {
  const iconColor = onDark ? netnet.surface : netnet.text;

  return (
    <View
      style={[
        styles.col,
        layout === "floating" ? styles.colFloating : styles.colStrip,
      ]}
    >
      <ActionBtn
        icon={saved ? "heart" : "heart-outline"}
        label="save"
        color={saved ? netnet.red : iconColor}
        onPress={onSave}
        onDark={onDark}
      />
      <ActionBtn
        icon="chatbubble-outline"
        label="say hi"
        color={iconColor}
        onPress={onMessage}
        onDark={onDark}
      />
      <ActionBtn
        icon="chevron-down"
        label="next"
        color={iconColor}
        onPress={onNext}
        onDark={onDark}
      />
    </View>
  );
}

function ActionBtn({
  icon,
  label,
  color,
  onPress,
  onDark,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  color: string;
  onPress: () => void;
  onDark?: boolean;
}) {
  return (
    <Pressable style={styles.btnWrap} onPress={onPress} hitSlop={8}>
      <View style={[styles.circle, onDark && styles.circleOnDark]}>
        <Ionicons name={icon} size={22} color={color} />
      </View>
      <Text style={[styles.label, onDark && styles.labelOnDark]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  col: {
    alignItems: "center",
    gap: 14,
  },
  colStrip: {},
  colFloating: {},
  btnWrap: {
    alignItems: "center",
    gap: 4,
  },
  circle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: netnet.surface,
    borderWidth: netnet.borderWidth,
    borderColor: netnet.border,
    alignItems: "center",
    justifyContent: "center",
  },
  circleOnDark: {
    backgroundColor: "rgba(255,255,255,0.1)",
    borderWidth: 0,
  },
  label: {
    fontFamily: netnetFonts.ui,
    fontSize: 11,
    color: netnet.muted,
  },
  labelOnDark: {
    color: "rgba(250, 247, 240, 0.35)",
  },
});
