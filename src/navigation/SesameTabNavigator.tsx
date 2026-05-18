import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { SesameBottomNav } from "../components/sesame/SesameBottomNav";
import { sesame } from "../constants/sesameTheme";
import { CloseFriendsTabScreen } from "../screens/sesame/CloseFriendsTabScreen";
import { DatingTabScreen } from "../screens/sesame/DatingTabScreen";
import { InstantTabScreen } from "../screens/sesame/InstantTabScreen";
import { JobsTabScreen } from "../screens/sesame/JobsTabScreen";
import type { SesameTabParamList } from "../types/sesameNavigation";

const Tab = createBottomTabNavigator<SesameTabParamList>();

export function SesameTabNavigator() {
  return (
    <Tab.Navigator
      tabBar={(props) => <SesameBottomNav {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: sesame.bg },
      }}
    >
      <Tab.Screen name="Instant" component={InstantTabScreen} />
      <Tab.Screen name="Friends" component={CloseFriendsTabScreen} />
      <Tab.Screen name="Dating" component={DatingTabScreen} />
      <Tab.Screen name="Jobs" component={JobsTabScreen} />
    </Tab.Navigator>
  );
}
