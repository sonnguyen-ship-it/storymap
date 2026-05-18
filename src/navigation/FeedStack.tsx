import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { NetNetFeedProvider } from "../context/NetNetFeedContext";
import { FeedScreen } from "../screens/FeedScreen";
import { PhotoPostScreen } from "../screens/PhotoPostScreen";
import { ComposeScreen } from "../screens/ComposeScreen";
import { MemeEditorScreen } from "../screens/MemeEditorScreen";
import type { FeedStackParamList } from "../types/navigation";

const Stack = createNativeStackNavigator<FeedStackParamList>();

export function FeedStack() {
  return (
    <NetNetFeedProvider>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Feed" component={FeedScreen} />
      <Stack.Screen
        name="PhotoPost"
        component={PhotoPostScreen}
        options={{ animation: "slide_from_bottom" }}
      />
      <Stack.Screen
        name="Compose"
        component={ComposeScreen}
        options={{ animation: "slide_from_bottom" }}
      />
      <Stack.Screen
        name="MemeEditor"
        component={MemeEditorScreen}
        options={{ animation: "slide_from_bottom" }}
      />
      </Stack.Navigator>
    </NetNetFeedProvider>
  );
}
