import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NetNetLogo } from "../components/NetNetLogo";
import { copy } from "../constants/copy";
import { netnet } from "../constants/netnetTheme";
import { netnetFonts } from "../constants/netnetFonts";
import { useAuth } from "../context/AuthContext";

type Mode = "login" | "signup";

type Props = {
  onSignedUp: (password: string) => void;
};

export function AuthScreen({ onSignedUp }: Props) {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<Mode>("login");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    setBusy(true);
    try {
      if (mode === "signup") {
        const { password: generated } = await signUp(phone);
        onSignedUp(generated);
      } else {
        await signIn(phone, password);
      }
    } catch (e) {
      const key = e instanceof Error ? e.message : "unknown";
      setError(copy.auth.errors[key as keyof typeof copy.auth.errors] ?? copy.auth.errors.unknown);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.inner}>
        <NetNetLogo size={28} onDark />
        <Text style={styles.title}>{copy.auth.title}</Text>
        <Text style={styles.sub}>{copy.auth.subtitle}</Text>

        <View style={styles.tabs}>
          <Pressable
            style={[styles.tab, mode === "login" && styles.tabOn]}
            onPress={() => setMode("login")}
          >
            <Text style={[styles.tabText, mode === "login" && styles.tabTextOn]}>
              {copy.auth.loginTab}
            </Text>
          </Pressable>
          <Pressable
            style={[styles.tab, mode === "signup" && styles.tabOn]}
            onPress={() => setMode("signup")}
          >
            <Text style={[styles.tabText, mode === "signup" && styles.tabTextOn]}>
              {copy.auth.signupTab}
            </Text>
          </Pressable>
        </View>

        <Text style={styles.label}>{copy.auth.phoneLabel}</Text>
        <TextInput
          style={styles.input}
          value={phone}
          onChangeText={setPhone}
          placeholder={copy.auth.phonePlaceholder}
          placeholderTextColor="rgba(250,247,240,0.35)"
          keyboardType="phone-pad"
          autoComplete="tel"
        />

        {mode === "login" ? (
          <>
            <Text style={styles.label}>{copy.auth.passwordLabel}</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder={copy.auth.passwordPlaceholder}
              placeholderTextColor="rgba(250,247,240,0.35)"
              secureTextEntry
              autoCapitalize="none"
            />
          </>
        ) : (
          <Text style={styles.hint}>{copy.auth.signupHint}</Text>
        )}

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable
          style={[styles.btn, busy && styles.btnDisabled]}
          onPress={submit}
          disabled={busy}
        >
          {busy ? (
            <ActivityIndicator color={netnet.postCanvasText} />
          ) : (
            <Text style={styles.btnText}>
              {mode === "login" ? copy.auth.loginCta : copy.auth.signupCta}
            </Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: netnet.postCanvas,
  },
  inner: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    gap: 10,
  },
  title: {
    fontFamily: netnetFonts.uiMedium,
    fontSize: 22,
    color: netnet.postCanvasText,
    marginTop: 16,
  },
  sub: {
    fontFamily: netnetFonts.ui,
    fontSize: 14,
    lineHeight: 21,
    color: "rgba(250,247,240,0.55)",
    marginBottom: 8,
  },
  tabs: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: netnet.radii.pill,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
  },
  tabOn: {
    backgroundColor: "rgba(255,255,255,0.12)",
    borderColor: netnet.postCanvasText,
  },
  tabText: {
    fontFamily: netnetFonts.ui,
    fontSize: 14,
    color: "rgba(250,247,240,0.45)",
  },
  tabTextOn: {
    color: netnet.postCanvasText,
    fontFamily: netnetFonts.uiMedium,
  },
  label: {
    fontFamily: netnetFonts.uiMedium,
    fontSize: 12,
    color: "rgba(250,247,240,0.65)",
    marginTop: 8,
  },
  input: {
    fontFamily: netnetFonts.ui,
    fontSize: 17,
    color: netnet.postCanvasText,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    borderRadius: netnet.radii.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  hint: {
    fontFamily: netnetFonts.ui,
    fontSize: 13,
    lineHeight: 20,
    color: "rgba(250,247,240,0.5)",
    marginTop: 4,
  },
  error: {
    fontFamily: netnetFonts.ui,
    fontSize: 13,
    color: netnet.red,
  },
  btn: {
    marginTop: 12,
    backgroundColor: netnet.red,
    borderRadius: netnet.radii.pill,
    paddingVertical: 14,
    alignItems: "center",
  },
  btnDisabled: { opacity: 0.6 },
  btnText: {
    fontFamily: netnetFonts.uiMedium,
    fontSize: 16,
    color: netnet.postCanvasText,
  },
});
