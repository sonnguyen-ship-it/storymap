/**
 * Shared material-top tab bar styling (visibility toggled separately).
 */
import { fonts } from "../constants/fonts";
import { border, colors } from "../constants/theme";

export const TOP_TAB_PRESET_PARTIAL = {
  tabBarActiveTintColor: colors.ink,
  tabBarInactiveTintColor: colors.inkFaint,
  tabBarLabelStyle: {
    fontFamily: fonts.condensed,
    fontSize: 11,
    fontWeight: "700" as const,
    letterSpacing: 0.8,
    textTransform: "uppercase" as const,
  },
  tabBarPressColor: colors.chipInactiveBg,
  tabBarScrollEnabled: false,
  tabBarItemStyle: { minHeight: 44 },
  tabBarStyle: {
    backgroundColor: colors.surface,
    borderBottomWidth: border.width,
    borderBottomColor: colors.border,
    elevation: 0,
    shadowOpacity: 0,
  },
  tabBarIndicatorStyle: {
    backgroundColor: colors.red,
    height: 2,
  },
};
