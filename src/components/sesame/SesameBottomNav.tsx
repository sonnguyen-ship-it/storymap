import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SESAME_BOTTOM_TAB_META } from "../../constants/sesameTabs";
import { sesame, sesameShadow } from "../../constants/sesameTheme";

const ICON_SIZE = 22;

export function SesameBottomNav({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, Platform.OS === "web" ? 12 : 8);

  return (
    <View
      nativeID="sesame-tabbar"
      style={[styles.wrapper, sesameShadow.soft, { paddingBottom: bottomPad }]}
    >
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const meta =
            SESAME_BOTTOM_TAB_META[
              route.name as keyof typeof SESAME_BOTTOM_TAB_META
            ];
          const color = focused
            ? (meta?.color ?? sesame.accent)
            : sesame.tabInactive;

          if (!meta) return null;

          return (
            <Pressable
              key={route.key}
              style={styles.item}
              onPress={() => navigation.navigate(route.name)}
              accessibilityRole="button"
              accessibilityState={{ selected: focused }}
            >
              <Ionicons
                name={focused ? meta.iconFocused : meta.icon}
                size={ICON_SIZE}
                color={color}
              />
              <Text style={[styles.label, { color }]} numberOfLines={1}>
                {meta.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: sesame.tabBar,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: sesame.border,
  },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingTop: 8,
    minHeight: 56,
  },
  item: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  label: {
    fontSize: 10,
    fontWeight: "600",
  },
});
