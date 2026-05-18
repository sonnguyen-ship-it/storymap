import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { copy } from "../constants/copy";
import { netnet } from "../constants/netnetTheme";
import { netnetFonts } from "../constants/netnetFonts";
import { useAuth } from "../context/AuthContext";
import { useAuthPrompt } from "../context/AuthPromptContext";

export function MeScreen() {
  const { user, signOut } = useAuth();
  const { requireAuth } = useAuthPrompt();

  if (!user) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.inner}>
          <Text style={styles.title}>{copy.me.title}</Text>
          <Text style={styles.guestBody}>{copy.me.guestBody}</Text>
          <Pressable style={styles.loginBtn} onPress={() => requireAuth()}>
            <Text style={styles.loginBtnText}>{copy.me.loginCta}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.inner}>
        <Text style={styles.title}>{copy.me.title}</Text>
        <View style={[styles.avatar, { backgroundColor: user.avatarBg }]}>
          <Text style={[styles.initials, { color: user.avatarColor }]}>
            {user.initials}
          </Text>
        </View>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.meta}>
          {user.companyCategory}
          {user.companyCategory && user.district ? " · " : ""}
          {user.district}
        </Text>
        {user.companyName ? (
          <Text style={styles.company}>{user.companyName}</Text>
        ) : null}
        <Text style={styles.phone}>{user.phone}</Text>

        <Pressable style={styles.logout} onPress={() => signOut()}>
          <Text style={styles.logoutText}>{copy.me.logout}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: netnet.postCanvas },
  inner: {
    flex: 1,
    padding: 24,
    alignItems: "center",
  },
  title: {
    alignSelf: "flex-start",
    fontFamily: netnetFonts.uiMedium,
    fontSize: 18,
    color: netnet.postCanvasText,
    marginBottom: 24,
  },
  guestBody: {
    fontFamily: netnetFonts.ui,
    fontSize: 15,
    lineHeight: 22,
    color: "rgba(250,247,240,0.55)",
    textAlign: "center",
    marginTop: 48,
    paddingHorizontal: 16,
  },
  loginBtn: {
    marginTop: 24,
    backgroundColor: netnet.red,
    borderRadius: netnet.radii.pill,
    paddingVertical: 14,
    paddingHorizontal: 28,
  },
  loginBtnText: {
    fontFamily: netnetFonts.uiMedium,
    fontSize: 16,
    color: netnet.postCanvasText,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.25)",
  },
  initials: {
    fontFamily: netnetFonts.uiMedium,
    fontSize: 24,
  },
  name: {
    fontFamily: netnetFonts.uiMedium,
    fontSize: 20,
    color: netnet.postCanvasText,
    marginTop: 16,
  },
  meta: {
    fontFamily: netnetFonts.ui,
    fontSize: 14,
    color: "rgba(250,247,240,0.55)",
    marginTop: 4,
  },
  company: {
    fontFamily: netnetFonts.ui,
    fontSize: 15,
    color: "rgba(250,247,240,0.75)",
    marginTop: 8,
  },
  phone: {
    fontFamily: netnetFonts.ui,
    fontSize: 13,
    color: "rgba(250,247,240,0.4)",
    marginTop: 12,
  },
  logout: {
    marginTop: 32,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: netnet.radii.pill,
    borderWidth: 1,
    borderColor: netnet.red,
  },
  logoutText: {
    fontFamily: netnetFonts.uiMedium,
    fontSize: 15,
    color: netnet.red,
  },
});
