import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { ConnectorCategoryMeta } from "../../constants/connectorCategories";
import { sesame, sesameRadii, sesameShadow } from "../../constants/sesameTheme";

type Props = {
  category: ConnectorCategoryMeta;
  answeredCount: number;
  onPress: () => void;
};

const iconMap: Record<string, keyof typeof Ionicons.glyphMap> = {
  heart: "heart",
  time: "time",
  briefcase: "briefcase",
  business: "business",
};

export function ConnectorCategoryCard({
  category,
  answeredCount,
  onPress,
}: Props) {
  const icon = iconMap[category.icon] ?? "ellipse";
  const total = category.questions.length;
  const progress = total > 0 ? answeredCount / total : 0;

  return (
    <Pressable style={[styles.card, sesameShadow.card]} onPress={onPress}>
      <View style={[styles.iconWrap, { backgroundColor: category.color + "33" }]}>
        <Ionicons name={icon} size={22} color={category.color} />
      </View>
      <View style={styles.meta}>
        <Text style={styles.title}>{category.title}</Text>
        <Text style={styles.sub}>{category.subtitle}</Text>
        <View style={styles.track}>
          <View
            style={[
              styles.fill,
              { width: `${progress * 100}%`, backgroundColor: category.color },
            ]}
          />
        </View>
      </View>
      <Ionicons name="chevron-forward" size={20} color={sesame.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: sesame.card,
    borderRadius: sesameRadii.lg,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  meta: { flex: 1 },
  title: { color: sesame.text, fontSize: 17, fontWeight: "700" },
  sub: { color: sesame.muted, fontSize: 13, marginTop: 2 },
  track: {
    height: 3,
    backgroundColor: sesame.fill,
    borderRadius: 2,
    marginTop: 10,
    overflow: "hidden",
  },
  fill: { height: "100%", borderRadius: 2 },
});
