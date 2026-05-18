import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  mobileLayout,
  netnet,
  tabBarBottomInset,
} from "../../constants/netnetTheme";
import { netnetFonts } from "../../constants/netnetFonts";
import { useAuthPrompt } from "../../context/AuthPromptContext";

const ICON_ON = netnet.postCanvasText;
const ICON_OFF = "rgba(250, 247, 240, 0.35)";
const ICON_SIZE = 22;
/** Post tab — slightly larger but same vertical slot as other icons */
const PLUS_SIZE = 40;

type Props = BottomTabBarProps & {
  savedBadge?: boolean;
};

export function BottomNav({ state, navigation, savedBadge }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { requireAuth } = useAuthPrompt();
  const bottomPad = tabBarBottomInset(insets.bottom);
  const isMobileWeb =
    Platform.OS === "web" && width <= mobileLayout.wideBreakpoint;

  const openPhotoPost = () => {
    requireAuth(() => {
      navigation.navigate("FeedTab", { screen: "PhotoPost" } as never);
    });
  };

  return (
    <View
      nativeID="netnet-tabbar"
      style={[
        styles.wrapper,
        isMobileWeb && styles.wrapperMobileWeb,
        isMobileWeb && { paddingBottom: bottomPad },
      ]}
    >
      <View style={[styles.bar, !isMobileWeb && { paddingBottom: bottomPad }]}>
        <View style={styles.topLine} pointerEvents="none" />

        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const color = focused ? ICON_ON : ICON_OFF;
          const isPost = route.name === "Post";

          return (
            <Pressable
              key={route.key}
              style={styles.item}
              onPress={() => {
                if (isPost) {
                  openPhotoPost();
                  return;
                }
                navigation.navigate(route.name);
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={isPost ? "post" : route.name}
            >
              <View style={styles.iconSlot}>
                {isPost ? (
                  <View style={styles.plusCircle}>
                    <Ionicons name="add" size={24} color={netnet.surface} />
                  </View>
                ) : (
                  <Ionicons
                    name={
                      route.name === "FeedTab"
                        ? "home"
                        : route.name === "Saved"
                          ? "heart"
                          : route.name === "MessagesTab"
                            ? "chatbubble-outline"
                            : "person-outline"
                    }
                    size={ICON_SIZE}
                    color={color}
                  />
                )}
              </View>
              <Text style={[styles.label, { color: isPost ? ICON_OFF : color }]}>
                {route.name === "FeedTab"
                  ? "feed"
                  : route.name === "Saved"
                    ? "saved"
                    : route.name === "MessagesTab"
                      ? "msg"
                      : isPost
                        ? "post"
                        : "me"}
              </Text>
              {route.name === "Saved" && savedBadge ? (
                <View style={styles.dot} />
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: netnet.postCanvas,
    ...Platform.select({
      android: { elevation: 8 },
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
      },
      default: {},
    }),
  },
  wrapperMobileWeb: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    ...Platform.select({
      web: {
        paddingLeft: "env(safe-area-inset-left)",
        paddingRight: "env(safe-area-inset-right)",
      } as object,
      default: {},
    }),
  },
  bar: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-around",
    backgroundColor: netnet.postCanvas,
    paddingTop: 8,
    paddingHorizontal: 4,
    minHeight: mobileLayout.tabBarContentHeight,
  },
  topLine: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: "rgba(255, 255, 255, 0.14)",
  },
  item: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 4,
    paddingBottom: 4,
    minHeight: 44,
  },
  iconSlot: {
    width: PLUS_SIZE,
    height: PLUS_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontFamily: netnetFonts.ui,
    fontSize: 11,
    textTransform: "lowercase",
    lineHeight: 13,
  },
  plusCircle: {
    width: PLUS_SIZE,
    height: PLUS_SIZE,
    borderRadius: PLUS_SIZE / 2,
    backgroundColor: netnet.red,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: {
    position: "absolute",
    top: 6,
    right: "28%",
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: netnet.red,
  },
});
