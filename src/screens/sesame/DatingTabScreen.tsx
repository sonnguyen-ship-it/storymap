import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { ConnectionsList } from "../../components/sesame/ConnectionsList";
import { SESAME_TAB_COLORS, SESAME_TAB_TINTS } from "../../constants/sesameTabs";
import { sesameRadii, sesameShadow } from "../../constants/sesameTheme";
import { sesameCopy } from "../../constants/sesameCopy";
import { sesame } from "../../constants/sesameTheme";
import {
  openConnection,
  useTabConnections,
  type SesameTabScreenProps,
} from "../../hooks/useTabConnections";

type Props = SesameTabScreenProps<"Dating">;

export function DatingTabScreen({ navigation }: Props) {
  const { ready, threads } = useTabConnections("dating");
  const color = SESAME_TAB_COLORS.dating;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <Text style={styles.title}>{sesameCopy.dating.title}</Text>
      <Text style={styles.sub}>{sesameCopy.dating.subtitle}</Text>

      <Pressable
        style={[
          styles.surveyCard,
          sesameShadow.card,
          { backgroundColor: SESAME_TAB_TINTS.dating },
        ]}
        onPress={() =>
          navigation.navigate("ConnectorFlow", { category: "dating" })
        }
      >
        <View style={[styles.surveyIcon, { backgroundColor: color + "33" }]}>
          <Ionicons name="heart" size={22} color={color} />
        </View>
        <View style={styles.surveyMeta}>
          <Text style={styles.surveyTitle}>{sesameCopy.dating.survey}</Text>
          <Text style={styles.surveySub}>{sesameCopy.dating.surveySub}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={sesame.muted} />
      </Pressable>

      <ConnectionsList
        title={sesameCopy.connections.dating}
        tab="dating"
        threads={threads}
        ready={ready}
        onPressThread={(t) => openConnection(navigation, t)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: sesame.bg },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: sesame.text,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  sub: {
    color: sesame.muted,
    paddingHorizontal: 16,
    marginTop: 4,
    marginBottom: 12,
    fontSize: 14,
  },
  surveyCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 14,
    borderRadius: sesameRadii.lg,
  },
  surveyIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  surveyMeta: { flex: 1 },
  surveyTitle: { color: sesame.text, fontWeight: "700", fontSize: 15 },
  surveySub: { color: sesame.muted, fontSize: 13, marginTop: 2 },
});
