import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { ConnectionsList } from "../../components/sesame/ConnectionsList";
import { SESAME_TAB_COLORS, SESAME_TAB_TINTS } from "../../constants/sesameTabs";
import { sesameRadii, sesameShadow } from "../../constants/sesameTheme";
import { sesameCopy } from "../../constants/sesameCopy";
import { sesame } from "../../constants/sesameTheme";
import type { ConnectorCategory } from "../../types/sesame";
import {
  openConnection,
  useTabConnections,
  type SesameTabScreenProps,
} from "../../hooks/useTabConnections";

type Props = SesameTabScreenProps<"Jobs">;

const JOB_SURVEYS: {
  category: ConnectorCategory;
  label: string;
  sub: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    category: "part_time",
    label: "Part-time",
    sub: "Ca linh hoạt",
    icon: "time",
  },
  {
    category: "full_time",
    label: "Full-time",
    sub: "Career ổn định",
    icon: "briefcase",
  },
  {
    category: "b2b",
    label: "B2B",
    sub: "Đối tác & vendor",
    icon: "business",
  },
];

export function JobsTabScreen({ navigation }: Props) {
  const { ready, threads } = useTabConnections("jobs");
  const color = SESAME_TAB_COLORS.jobs;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <Text style={styles.title}>{sesameCopy.jobs.title}</Text>
      <Text style={styles.sub}>{sesameCopy.jobs.subtitle}</Text>

      <View style={styles.surveyRow}>
        {JOB_SURVEYS.map((item) => (
          <Pressable
            key={item.category}
            style={[
              styles.surveyChip,
              sesameShadow.card,
              { backgroundColor: SESAME_TAB_TINTS.jobs },
            ]}
            onPress={() =>
              navigation.navigate("ConnectorFlow", { category: item.category })
            }
          >
            <Ionicons name={item.icon} size={18} color={color} />
            <Text style={styles.surveyChipLabel}>{item.label}</Text>
          </Pressable>
        ))}
      </View>

      <ConnectionsList
        title={sesameCopy.connections.jobs}
        tab="jobs"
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
  surveyRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  surveyChip: {
    flex: 1,
    alignItems: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: sesameRadii.md,
  },
  surveyChipLabel: {
    color: sesame.text,
    fontSize: 11,
    fontWeight: "700",
  },
});
