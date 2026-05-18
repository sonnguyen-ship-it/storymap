import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { CommonActions, useNavigation } from "@react-navigation/native";
import { useAuthPrompt } from "../context/AuthPromptContext";
import { netnet } from "../constants/netnetTheme";

/** Post tab opens camera on Feed stack — never show a blank screen here */
export function PostTabStub() {
  const navigation = useNavigation();
  const { requireAuth } = useAuthPrompt();

  useEffect(() => {
    requireAuth(() => {
      navigation.dispatch(
        CommonActions.navigate({
          name: "FeedTab",
          params: { screen: "PhotoPost" },
        }),
      );
    });
  }, [navigation, requireAuth]);

  return (
    <View style={styles.root}>
      <ActivityIndicator color={netnet.postCanvasText} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: netnet.postCanvas,
    alignItems: "center",
    justifyContent: "center",
  },
});
