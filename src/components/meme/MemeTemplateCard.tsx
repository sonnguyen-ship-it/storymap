import { Pressable, StyleSheet, Text, View } from "react-native";
import { MemeOverlayCanvas } from "./MemeOverlayCanvas";
import { border, colors, radii } from "../../constants/theme";
import type { MemeTemplate } from "../../types/messages";

const SIZE = 88;

type Props = {
  template: MemeTemplate;
  onPress: () => void;
};

export function MemeTemplateCard({ template, onPress }: Props) {
  return (
    <Pressable
      style={({ pressed }) => [styles.wrap, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityLabel={`Meme template ${template.label}`}
    >
      <View style={styles.thumb}>
        <MemeOverlayCanvas
          photoUri={template.imageUrl}
          overlay={template.overlay}
          variant="compact"
        />
      </View>
      <Text style={styles.label} numberOfLines={1}>
        {template.label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: SIZE,
    alignItems: "center",
  },
  pressed: { opacity: 0.85 },
  thumb: {
    width: SIZE,
    height: SIZE,
    borderWidth: border.width,
    borderColor: colors.border,
    borderRadius: radii.sm,
    overflow: "hidden",
    backgroundColor: colors.creamDark,
  },
  label: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.3,
    color: colors.ink,
    marginTop: 6,
    textAlign: "center",
    width: SIZE,
  },
});
