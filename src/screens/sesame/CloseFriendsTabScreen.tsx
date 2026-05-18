import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ConnectionsList } from "../../components/sesame/ConnectionsList";
import { StoriesRow } from "../../components/sesame/StoriesRow";
import { sesameCopy } from "../../constants/sesameCopy";
import { sesame } from "../../constants/sesameTheme";
import { useStories } from "../../context/StoriesContext";
import {
  openConnection,
  useTabConnections,
  type SesameTabScreenProps,
} from "../../hooks/useTabConnections";

type Props = SesameTabScreenProps<"Friends">;

export function CloseFriendsTabScreen({ navigation }: Props) {
  const { ready, threads } = useTabConnections("friends");
  const { stories, markStoryViewed } = useStories();

  const openStory = (story: (typeof stories)[number]) => {
    navigation.navigate("StoryViewer", { story });
    markStoryViewed(story.id);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <Text style={styles.title}>{sesameCopy.friends.title}</Text>

      <Text style={styles.section}>{sesameCopy.friends.stories}</Text>
      <StoriesRow stories={stories} onPress={openStory} />

      <ConnectionsList
        title={sesameCopy.connections.friends}
        tab="friends"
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
  section: {
    fontSize: 11,
    color: sesame.muted,
    paddingHorizontal: 16,
    marginTop: 12,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
});
