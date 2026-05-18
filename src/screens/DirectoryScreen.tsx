import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NarrowFeedShell } from "../components/NarrowFeedShell";
import { MOCK_GROUPS } from "../data/mockGroups";
import { copy } from "../constants/copy";
import { border, colors } from "../constants/theme";
import { fonts } from "../constants/fonts";

const ENTRIES = [
  { name: "Saigon Freight Co.", cat: "Logistics", district: "Q.7" },
  { name: "EventCraft Vietnam", cat: "Sự kiện", district: "TP.HCM" },
  { name: "NovaTech Solutions", cat: "Công nghệ", district: "Bình Dương" },
  { name: "GreenBowl Foods", cat: "F&B", district: "Miền Nam" },
  { name: "HCMC Customs Desk", cat: "Xuất nhập khẩu", district: "TP.HCM" },
];

export function DirectoryScreen() {
  return (
    <NarrowFeedShell>
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <View style={styles.header}>
          <Text style={styles.title}>{copy.directory.title}</Text>
          <Text style={styles.sub}>
            {copy.directory.subtitle(ENTRIES.length)}
          </Text>
        </View>
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.section}>{copy.directory.groups}</Text>
          {MOCK_GROUPS.map((g) => (
            <View key={g.id} style={styles.row}>
              <Text style={styles.index}>—</Text>
              <Text style={styles.rowTitle}>{g.name.toUpperCase()}</Text>
            </View>
          ))}
          <Text style={[styles.section, styles.sectionGap]}>
            {copy.directory.companies}
          </Text>
          {ENTRIES.map((e) => (
            <View key={e.name} style={styles.entry}>
              <Text style={styles.entryName}>{e.name}</Text>
              <Text style={styles.entryMeta}>
                {e.cat} · {e.district}
              </Text>
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    </NarrowFeedShell>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: border.width,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 18,
    letterSpacing: -0.5,
    color: colors.ink,
  },
  sub: {
    fontSize: 11,
    color: colors.inkMuted,
    marginTop: 4,
    letterSpacing: 0.3,
  },
  scroll: { padding: 16, paddingBottom: 32 },
  section: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.4,
    color: colors.inkMuted,
    marginBottom: 10,
  },
  sectionGap: { marginTop: 24 },
  row: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 8,
    paddingVertical: 8,
    borderBottomWidth: border.hairline,
    borderBottomColor: colors.borderTertiary,
  },
  index: { fontSize: 14, color: colors.red },
  rowTitle: {
    fontFamily: fonts.condensed,
    fontSize: 14,
    letterSpacing: 0.4,
    color: colors.ink,
  },
  entry: {
    paddingVertical: 10,
    borderBottomWidth: border.width,
    borderBottomColor: colors.border,
  },
  entryName: {
    fontFamily: fonts.condensed,
    fontSize: 15,
    color: colors.ink,
    letterSpacing: -0.2,
  },
  entryMeta: {
    fontSize: 12,
    color: colors.inkMuted,
    marginTop: 2,
  },
});
