import { Platform, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  mobileLayout,
  tabBarBottomInset,
  tabBarTotalHeight,
} from "../constants/netnetTheme";

export type MobileFrameMetrics = {
  /** True when UI is centered in a phone-width column (web / tablet) */
  isFramed: boolean;
  frameWidth: number;
  windowWidth: number;
  windowHeight: number;
  topInset: number;
  bottomInset: number;
  tabBarHeight: number;
  /** Height available to feed content (above tab bar) */
  contentHeight: number;
  videoFrameHeight: number;
  actionStripHeight: number;
  horizontalPad: number;
};

export function useMobileFrameMetrics(): MobileFrameMetrics {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  /** Desktop/tablet web only — phone browsers use full-bleed layout */
  const isFramed =
    Platform.OS === "web" && windowWidth > mobileLayout.wideBreakpoint;

  const frameWidth = isFramed
    ? Math.min(mobileLayout.maxWidth, windowWidth)
    : windowWidth;

  const topInset = Math.max(
    insets.top,
    Platform.OS === "web" ? mobileLayout.webMinTop : 0,
  );
  const bottomInset = tabBarBottomInset(insets.bottom);
  const tabBarHeight = tabBarTotalHeight(insets.bottom);
  const contentHeight = windowHeight - tabBarHeight;

  const videoFrameHeight = Math.min(
    mobileLayout.videoMaxH,
    Math.max(
      mobileLayout.videoMinH,
      Math.round(frameWidth * mobileLayout.videoWidthRatio),
    ),
  );

  return {
    isFramed,
    frameWidth,
    windowWidth,
    windowHeight,
    topInset,
    bottomInset,
    tabBarHeight,
    contentHeight,
    videoFrameHeight,
    actionStripHeight: mobileLayout.actionStripH,
    horizontalPad: mobileLayout.horizontalPad,
  };
}
