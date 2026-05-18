import { DefaultTheme, NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { MobileAppShell } from "../components/MobileAppShell";
import { sesame } from "../constants/sesameTheme";
import { ConnectorFlowScreen } from "../screens/sesame/ConnectorFlowScreen";
import { ConnectorResultsScreen } from "../screens/sesame/ConnectorResultsScreen";
import { SesameMessageThreadScreen } from "../screens/sesame/SesameMessageThreadScreen";
import { StoryViewerScreen } from "../screens/sesame/StoryViewerScreen";
import { SesameTabNavigator } from "./SesameTabNavigator";
import type { SesameStackParamList } from "../types/sesameNavigation";

const Stack = createNativeStackNavigator<SesameStackParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: sesame.bg,
    card: sesame.surface,
    border: sesame.border,
    text: sesame.text,
    primary: sesame.accent,
  },
};

export function SesameRootNavigator() {
  return (
    <SafeAreaProvider>
      <NavigationContainer theme={navTheme}>
        <MobileAppShell>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Main" component={SesameTabNavigator} />
            <Stack.Screen name="MessageThread" component={SesameMessageThreadScreen} />
            <Stack.Screen
              name="StoryViewer"
              component={StoryViewerScreen}
              options={{ presentation: "fullScreenModal" }}
            />
            <Stack.Screen name="ConnectorFlow" component={ConnectorFlowScreen} />
            <Stack.Screen name="ConnectorResults" component={ConnectorResultsScreen} />
          </Stack.Navigator>
        </MobileAppShell>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
