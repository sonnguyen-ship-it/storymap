import { Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { copy } from "../constants/copy";
import { border, colors } from "../constants/theme";
import { NetNetLogo } from "./NetNetLogo";

export function TopBar() {
  return (
    <View style={styles.row}>
      <View style={styles.side} />
      <NetNetLogo size={26} />
      <View style={[styles.side, styles.icons]}>
        <Pressable
          style={styles.iconBtn}
          accessibilityLabel={copy.feed.search}
        >
          <Ionicons name="search-outline" size={22} color={colors.ink} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: colors.surface,
    borderBottomWidth: border.width,
    borderBottomColor: colors.border,
  },
  side: {
    width: 40,
    alignItems: "flex-end",
  },
  icons: {
    flexDirection: "row",
  },
  iconBtn: {
    padding: 4,
  },
});
