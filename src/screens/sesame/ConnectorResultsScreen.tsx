import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { Pressable } from "react-native";
import { sesameCopy } from "../../constants/sesameCopy";
import { sesame, sesameRadii, sesameShadow } from "../../constants/sesameTheme";
import { useConnector } from "../../context/ConnectorContext";
import type { SesameStackParamList } from "../../types/sesameNavigation";

type Props = NativeStackScreenProps<SesameStackParamList, "ConnectorResults">;

export function ConnectorResultsScreen({ navigation }: Props) {
  const { lastResults } = useConnector();
  const results = lastResults ?? [];

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.popToTop()} hitSlop={12}>
          <Ionicons name="chevron-back" size={24} color={sesame.text} />
        </Pressable>
        <Text style={styles.title}>{sesameCopy.connector.results}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {results.map((r) => (
          <View key={r.id} style={[styles.card, sesameShadow.card]}>
            <View style={[styles.avatar, { backgroundColor: r.avatarBg }]}>
              <Text style={styles.initials}>{r.initials}</Text>
            </View>
            <View style={styles.meta}>
              <Text style={styles.cardTitle}>{r.title}</Text>
              <Text style={styles.cardSub}>{r.subtitle}</Text>
              <View style={styles.tags}>
                {r.tags.map((t) => (
                  <Text key={t} style={styles.tag}>
                    {t}
                  </Text>
                ))}
              </View>
            </View>
            <Text style={styles.score}>{r.matchScore}%</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: sesame.bg },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    gap: 8,
  },
  title: { color: sesame.text, fontSize: 18, fontWeight: "700" },
  list: { padding: 16, gap: 12 },
  card: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: sesame.card,
    borderRadius: sesameRadii.lg,
    padding: 16,
    marginBottom: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  initials: { color: sesame.text, fontWeight: "700", fontSize: 16 },
  meta: { flex: 1 },
  cardTitle: { color: sesame.text, fontSize: 16, fontWeight: "700" },
  cardSub: { color: sesame.muted, fontSize: 13, marginTop: 4 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 8 },
  tag: {
    fontSize: 11,
    color: sesame.accent,
    backgroundColor: "rgba(0, 122, 255, 0.12)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  score: { color: sesame.accent, fontWeight: "800", fontSize: 18 },
});
