import { useEffect, useState } from "react";
import { ActivityIndicator, Platform, StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { AuthProvider, useAuth } from "./src/context/AuthContext";
import { AuthPromptProvider } from "./src/context/AuthPromptContext";
import { ConnectorProvider } from "./src/context/ConnectorContext";
import { FeedProvider } from "./src/context/FeedContext";
import { InstantPhotosProvider } from "./src/context/InstantPhotosContext";
import { MessagesProvider } from "./src/context/MessagesContext";
import { StoriesProvider } from "./src/context/StoriesContext";
import { SesameRootNavigator } from "./src/navigation/SesameRootNavigator";
import { AuthPromptOverlay } from "./src/components/AuthPromptOverlay";
import { ProfileSetupScreen } from "./src/screens/ProfileSetupScreen";
import { SignupPasswordScreen } from "./src/screens/SignupPasswordScreen";
import { useAppFonts } from "./src/hooks/useAppFonts";
import { netnet } from "./src/constants/netnetTheme";
import { sesame } from "./src/constants/sesameTheme";

function AppGate() {
  const { user, loading, profileComplete } = useAuth();
  const [signupPassword, setSignupPassword] = useState<string | null>(null);

  if (loading) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator color={netnet.postCanvasText} />
      </View>
    );
  }

  return (
    <View style={styles.appRoot}>
      <AuthPromptProvider>
        <FeedProvider>
          <InstantPhotosProvider>
            <StoriesProvider>
              <ConnectorProvider>
                <MessagesProvider>
                  <SesameRootNavigator />
                  <AuthPromptOverlay onSignedUp={setSignupPassword} />
                </MessagesProvider>
              </ConnectorProvider>
            </StoriesProvider>
          </InstantPhotosProvider>
        </FeedProvider>
      </AuthPromptProvider>

      {signupPassword ? (
        <View style={styles.overlay}>
          <SignupPasswordScreen
            password={signupPassword}
            onContinue={() => setSignupPassword(null)}
          />
        </View>
      ) : null}

      {user && !profileComplete && !signupPassword ? (
        <View style={styles.overlay}>
          <ProfileSetupScreen />
        </View>
      ) : null}
    </View>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useAppFonts();

  useEffect(() => {
    if (Platform.OS !== "web" || typeof document === "undefined") return;

    const root = document.documentElement;
    const body = document.body;
    root.style.height = "100%";
    body.style.height = "100%";
    body.style.margin = "0";
    body.style.backgroundColor = sesame.bg;
    body.style.overscrollBehavior = "none";

    if (Platform.OS === "web") {
      root.style.minHeight = "100dvh";
      body.style.minHeight = "100dvh";
      const rootEl = document.getElementById("root");
      if (rootEl) {
        rootEl.style.minHeight = "100dvh";
        rootEl.style.display = "flex";
        rootEl.style.flex = "1";
      }
    }

    const viewport = document.querySelector('meta[name="viewport"]');
    if (viewport) {
      viewport.setAttribute(
        "content",
        "width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover",
      );
    }

    const styleId = "sesame-mobile-web";
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.textContent = `
        @media (max-width: 480px) {
          #sesame-tabbar {
            position: fixed !important;
            bottom: 0;
            left: 0;
            right: 0;
            z-index: 1000;
          }
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  if (!fontsLoaded && !fontError) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator color={netnet.text} />
        <StatusBar style="dark" />
      </View>
    );
  }

  return (
    <View style={styles.appRoot}>
      <AuthProvider>
        <AppGate />
      </AuthProvider>
      <StatusBar style="dark" />
    </View>
  );
}

const styles = StyleSheet.create({
  appRoot: {
    flex: 1,
    backgroundColor: sesame.bg,
  },
  boot: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: netnet.postCanvas,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 300,
    backgroundColor: netnet.postCanvas,
  },
});
