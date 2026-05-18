import { Platform, useWindowDimensions } from "react-native";
import { layout } from "../constants/theme";

export function useIsDesktopLayout() {
  const { width } = useWindowDimensions();
  return Platform.OS === "web" || width >= layout.wideBreakpoint;
}
