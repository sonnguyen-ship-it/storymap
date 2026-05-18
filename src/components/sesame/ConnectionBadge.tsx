import { StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SESAME_TAB_BADGES } from "../../constants/sesameTabs";
import { sesame } from "../../constants/sesameTheme";
import type { SesameTabIconName } from "../../constants/sesameTabs";
import type { SesameTabKind } from "../../types/sesame";

type Props = {
  tab: SesameTabKind;
  icon?: SesameTabIconName;
  color?: string;
};

export function ConnectionBadge({ tab, icon, color }: Props) {
  const defaults = SESAME_TAB_BADGES[tab];
  const badgeColor = color ?? defaults.color;
  const badgeIcon = icon ?? defaults.icon;

  return (
    <View style={[styles.badge, { backgroundColor: badgeColor }]}>
      <Ionicons name={badgeIcon} size={11} color={defaults.iconOnBadge} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: "absolute",
    top: -2,
    right: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: sesame.surface,
  },
});
