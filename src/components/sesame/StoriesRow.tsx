import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { FriendStory } from "../../types/sesame";
import { SESAME_TAB_COLORS } from "../../constants/sesameTabs";
import { sesame } from "../../constants/sesameTheme";
import { sesameCopy } from "../../constants/sesameCopy";

type Props = {
  stories: FriendStory[];
  onPress: (story: FriendStory) => void;
  onAddStory?: () => void;
};

export function StoriesRow({ stories, onPress, onAddStory }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scroll}
    >
      <Pressable style={styles.item} onPress={onAddStory}>
        <View style={styles.addRing}>
          <Ionicons name="add" size={28} color={sesame.text} />
        </View>
        <Text style={styles.name}>{sesameCopy.friends.addStory}</Text>
      </Pressable>
      {stories.map((story) => (
        <Pressable key={story.id} onPress={() => onPress(story)} style={styles.item}>
          <View
            style={[
              styles.ring,
              !story.viewed && styles.ringUnviewed,
            ]}
          >
            <Image source={{ uri: story.imageUrl }} style={styles.thumb} />
          </View>
          <Text style={styles.name} numberOfLines={1}>
            {story.authorName}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 16, gap: 14, paddingVertical: 8 },
  item: { alignItems: "center", width: 76 },
  ring: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: sesame.border,
    padding: 2,
    overflow: "hidden",
  },
  ringUnviewed: {
    borderColor: SESAME_TAB_COLORS.friends,
    borderWidth: 2.5,
  },
  addRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: sesame.border,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: sesame.fillSecondary,
  },
  thumb: { width: "100%", height: "100%", borderRadius: 32 },
  name: {
    marginTop: 6,
    fontSize: 11,
    color: sesame.muted,
    maxWidth: 76,
    textAlign: "center",
  },
});
