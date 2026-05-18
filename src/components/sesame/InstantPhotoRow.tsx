import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SESAME_TAB_COLORS } from "../../constants/sesameTabs";
import type { InstantPhoto } from "../../types/sesame";
import { sesame } from "../../constants/sesameTheme";

type Props = {
  photos: InstantPhoto[];
  onPress: (photo: InstantPhoto) => void;
};

export function InstantPhotoRow({ photos, onPress }: Props) {
  if (photos.length === 0) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scroll}
    >
      {photos.map((photo) => (
        <Pressable key={photo.id} onPress={() => onPress(photo)} style={styles.item}>
          <View style={[styles.ring, { borderColor: SESAME_TAB_COLORS.instant }]}>
            <Image source={{ uri: photo.imageUrl }} style={styles.thumb} />
          </View>
          <Text style={styles.name} numberOfLines={1}>
            {photo.authorName.split(" ")[0]}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 16, gap: 14, paddingBottom: 8 },
  item: { alignItems: "center", width: 72 },
  ring: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2.5,
    padding: 2,
    overflow: "hidden",
  },
  thumb: { width: "100%", height: "100%", borderRadius: 30 },
  name: {
    marginTop: 6,
    fontSize: 11,
    color: sesame.muted,
    maxWidth: 72,
    textAlign: "center",
  },
});
