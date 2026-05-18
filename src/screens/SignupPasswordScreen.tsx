import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { copy } from "../constants/copy";
import { netnet } from "../constants/netnetTheme";
import { netnetFonts } from "../constants/netnetFonts";
import { useAuth } from "../context/AuthContext";

type Props = {
  password: string;
  onContinue: () => void;
};

export function SignupPasswordScreen({ password, onContinue }: Props) {
  const { copyPassword } = useAuth();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.inner}>
        <Text style={styles.title}>{copy.auth.passwordCreatedTitle}</Text>
        <Text style={styles.sub}>{copy.auth.passwordCreatedSub}</Text>
        <View style={styles.box}>
          <Text style={styles.password} selectable>
            {password}
          </Text>
        </View>
        <Pressable
          style={styles.secondary}
          onPress={() => copyPassword(password)}
        >
          <Text style={styles.secondaryText}>{copy.auth.copyPassword}</Text>
        </Pressable>
        <Pressable style={styles.btn} onPress={onContinue}>
          <Text style={styles.btnText}>{copy.auth.continueProfile}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: netnet.postCanvas },
  inner: { flex: 1, padding: 24, gap: 12 },
  title: {
    fontFamily: netnetFonts.uiMedium,
    fontSize: 20,
    color: netnet.postCanvasText,
    marginTop: 24,
  },
  sub: {
    fontFamily: netnetFonts.ui,
    fontSize: 14,
    lineHeight: 21,
    color: "rgba(250,247,240,0.55)",
  },
  box: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    borderRadius: netnet.radii.md,
    padding: 16,
    backgroundColor: "rgba(0,0,0,0.25)",
  },
  password: {
    fontFamily: netnetFonts.uiMedium,
    fontSize: 18,
    color: netnet.postCanvasText,
    letterSpacing: 1,
  },
  secondary: { alignItems: "center", paddingVertical: 8 },
  secondaryText: {
    fontFamily: netnetFonts.uiMedium,
    fontSize: 14,
    color: netnet.red,
  },
  btn: {
    marginTop: 8,
    backgroundColor: netnet.red,
    borderRadius: netnet.radii.pill,
    paddingVertical: 14,
    alignItems: "center",
  },
  btnText: {
    fontFamily: netnetFonts.uiMedium,
    fontSize: 16,
    color: netnet.postCanvasText,
  },
});
