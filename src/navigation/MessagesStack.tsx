import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { MessagesScreen } from "../screens/MessagesScreen";
import { MessageThreadScreen } from "../screens/MessageThreadScreen";
import { MemeEditorScreen } from "../screens/MemeEditorScreen";
import type { MessagesStackParamList } from "../types/navigation";

const Stack = createNativeStackNavigator<MessagesStackParamList>();

export function MessagesStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Inbox" component={MessagesScreen} />
      <Stack.Screen name="Thread" component={MessageThreadScreen} />
      <Stack.Screen
        name="MemeEditor"
        component={MemeEditorScreen}
        options={{ animation: "slide_from_bottom" }}
      />
    </Stack.Navigator>
  );
}
