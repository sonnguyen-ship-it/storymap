import { Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { NetNetLogo } from "../NetNetLogo";
import { useMobileFrame } from "../../context/MobileFrameContext";
import { netnet } from "../../constants/netnetTheme";

type Props = {
  onSearch?: () => void;
  onDark?: boolean;
};

export function FeedTopBar({ onSearch, onDark = false }: Props) {
  const { topInset, horizontalPad } = useMobileFrame();

  return (
    <View
      style={[
        styles.bar,
        { top: topInset + 6, left: horizontalPad, right: horizontalPad },
      ]}
    >
      <NetNetLogo size={17} onDark={onDark} />
      <Pressable
        style={[styles.searchBtn, onDark && styles.searchBtnOnDark]}
        onPress={onSearch}
        accessibilityRole="button"
        accessibilityLabel="Search"
      >
        <Ionicons
          name="search"
          size={18}
          color={onDark ? netnet.surface : netnet.text}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    zIndex: 30,
  },
  searchBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: netnet.surface,
    borderWidth: netnet.borderWidth,
    borderColor: netnet.border,
    alignItems: "center",
    justifyContent: "center",
  },
  searchBtnOnDark: {
    backgroundColor: "rgba(255,255,255,0.1)",
    borderWidth: 0,
  },
});
