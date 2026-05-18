import { StyleSheet, Text, View } from "react-native";
import { netnet } from "../constants/netnetTheme";
import { netnetFonts } from "../constants/netnetFonts";

type Props = {
  title: string;
};

export function PlaceholderScreen({ title }: Props) {
  return (
    <View style={styles.root}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.sub}>Coming soon</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: netnet.bg,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  title: {
    fontFamily: netnetFonts.display,
    fontSize: 22,
    color: netnet.text,
    marginBottom: 8,
  },
  sub: {
    fontFamily: netnetFonts.ui,
    fontSize: 14,
    color: netnet.muted,
  },
});
