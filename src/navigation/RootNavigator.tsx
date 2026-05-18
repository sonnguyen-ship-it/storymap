import { NavigationContainer, DarkTheme } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { MobileAppShell } from "../components/MobileAppShell";
import { BottomNav } from "../components/feed/BottomNav";
import { FeedStack } from "./FeedStack";
import { MessagesStack } from "./MessagesStack";
import { FeedScreen } from "../screens/FeedScreen";
import { MeScreen } from "../screens/MeScreen";
import { PlaceholderScreen } from "../screens/PlaceholderScreen";
import { PostTabStub } from "../screens/PostTabStub";
import { useAuthPrompt } from "../context/AuthPromptContext";
import { netnet } from "../constants/netnetTheme";
import type { RootTabParamList } from "../types/navigation";

const Tab = createBottomTabNavigator<RootTabParamList>();

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: netnet.postCanvas,
    card: netnet.postCanvas,
    border: netnet.border,
    text: netnet.text,
    primary: netnet.red,
  },
};

export function RootNavigator() {
  const { requireAuth } = useAuthPrompt();

  return (
    <SafeAreaProvider>
      <NavigationContainer theme={navTheme}>
        <MobileAppShell>
          <Tab.Navigator
            tabBar={(props) => <BottomNav {...props} savedBadge={false} />}
            screenOptions={{
              headerShown: false,
              sceneStyle: {
                flex: 1,
                backgroundColor: netnet.postCanvas,
              },
              tabBarStyle: Platform.select({
                web: {
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor: "transparent",
                  borderTopWidth: 0,
                  elevation: 0,
                },
                default: undefined,
              }),
            }}
          >
          <Tab.Screen
            name="FeedTab"
            component={FeedStack}
            options={{ title: "feed" }}
          />
          <Tab.Screen
            name="MessagesTab"
            component={MessagesStack}
            options={{ title: "msg" }}
          />
          <Tab.Screen
            name="Post"
            component={PostTabStub}
            options={{ title: "post" }}
            listeners={({ navigation: tabNav }) => ({
              tabPress: (e) => {
                e.preventDefault();
                requireAuth(() => {
                  tabNav.navigate("FeedTab", { screen: "PhotoPost" });
                });
              },
            })}
          />
          <Tab.Screen name="Saved" options={{ title: "saved" }}>
            {() => <PlaceholderScreen title="Saved" />}
          </Tab.Screen>
          <Tab.Screen name="Me" component={MeScreen} options={{ title: "me" }} />
          </Tab.Navigator>
        </MobileAppShell>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

