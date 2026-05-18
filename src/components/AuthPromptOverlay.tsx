import { Pressable, StyleSheet, Text, View } from "react-native";
import { AuthScreen } from "../screens/AuthScreen";
import { useAuthPrompt } from "../context/AuthPromptContext";
import { copy } from "../constants/copy";
import { netnet } from "../constants/netnetTheme";
import { netnetFonts } from "../constants/netnetFonts";

type Props = {
  onSignedUp: (password: string) => void;
};

export function AuthPromptOverlay({ onSignedUp }: Props) {
  const { visible, dismiss } = useAuthPrompt();

  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <Pressable
        style={styles.close}
        onPress={dismiss}
        accessibilityRole="button"
        accessibilityLabel={copy.auth.close}
      >
        <Text style={styles.closeText}>×</Text>
      </Pressable>
      <AuthScreen
        onSignedUp={(password) => {
          dismiss();
          onSignedUp(password);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 200,
    backgroundColor: netnet.postCanvas,
  },
  close: {
    position: "absolute",
    top: 52,
    right: 20,
    zIndex: 210,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  closeText: {
    fontFamily: netnetFonts.ui,
    fontSize: 28,
    lineHeight: 30,
    color: netnet.postCanvasText,
  },
});
