import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { copy } from "../constants/copy";
import { border, colors, radii } from "../constants/theme";

type Props = {
  onTextPress: () => void;
  onPostPress: () => void;
};

export function FeedComposeBar({ onTextPress, onPostPress }: Props) {
  return (
    <View style={styles.row}>
      <Pressable
        style={styles.input}
        onPress={onTextPress}
        accessibilityLabel={copy.a11y.composePost}
      >
        <Text style={styles.placeholder}>{copy.feed.composePlaceholder}</Text>
      </Pressable>
      <Pressable
        style={styles.postBtn}
        onPress={onPostPress}
        accessibilityLabel={copy.a11y.postMeme}
      >
        <View style={styles.postInner}>
          <Ionicons name="add" size={22} color={colors.surface} />
        </View>
        <Text style={styles.postLabel}>{copy.feed.postButton}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.surface,
    borderBottomWidth: border.width,
    borderBottomColor: colors.border,
  },
  input: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: radii.md,
    backgroundColor: colors.cream,
    borderWidth: border.width,
    borderColor: colors.border,
  },
  placeholder: {
    fontSize: 13,
    color: colors.inkFaint,
    letterSpacing: -0.1,
  },
  postBtn: {
    alignItems: "center",
    gap: 2,
    paddingLeft: 2,
  },
  postInner: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.red,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: border.width,
    borderColor: colors.border,
  },
  postLabel: {
    fontSize: 9,
    fontWeight: "700",
    color: colors.inkMuted,
    letterSpacing: 0.2,
  },
});
