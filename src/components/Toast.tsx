import { StyleSheet, Text, View } from "react-native";
import { border, colors, radii } from "../constants/theme";

type Props = { message: string | null };

export function Toast({ message }: Props) {
  if (!message) return null;
  return (
    <View style={styles.wrap} pointerEvents="none">
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    bottom: 72,
    alignSelf: "center",
    backgroundColor: colors.ink,
    borderWidth: border.width,
    borderColor: colors.border,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: radii.sm,
    maxWidth: "88%",
  },
  text: {
    color: colors.surface,
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: -0.1,
  },
});
