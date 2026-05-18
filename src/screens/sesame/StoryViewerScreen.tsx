import { useState } from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { sesame } from "../../constants/sesameTheme";
import type { SesameStackParamList } from "../../types/sesameNavigation";

type Props = NativeStackScreenProps<SesameStackParamList, "StoryViewer">;

export function StoryViewerScreen({ navigation, route }: Props) {
  const { story } = route.params;
  const [slideIndex, setSlideIndex] = useState(0);
  const slide = story.slides[slideIndex] ?? story.slides[0];

  const next = () => {
    if (slideIndex < story.slides.length - 1) {
      setSlideIndex((i) => i + 1);
    } else {
      navigation.goBack();
    }
  };

  if (!slide) {
    navigation.goBack();
    return null;
  }

  return (
    <View style={styles.root}>
      <Image source={{ uri: slide.imageUrl }} style={styles.image} resizeMode="cover" />
      <SafeAreaView style={styles.overlay} edges={["top", "bottom"]}>
        <View style={styles.bars}>
          {story.slides.map((_, i) => (
            <View
              key={i}
              style={[styles.bar, i <= slideIndex && styles.barFilled]}
            />
          ))}
        </View>
        <Text style={styles.author}>{story.authorName}</Text>
        {slide.caption ? <Text style={styles.caption}>{slide.caption}</Text> : null}
        <Pressable style={styles.tapZone} onPress={next} />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#000" },
  image: { ...StyleSheet.absoluteFillObject },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.2)",
    paddingHorizontal: 12,
  },
  bars: { flexDirection: "row", gap: 4, marginTop: 8 },
  bar: {
    flex: 1,
    height: 2,
    backgroundColor: "rgba(255,255,255,0.3)",
    borderRadius: 1,
  },
  barFilled: { backgroundColor: sesame.text },
  author: { color: sesame.text, fontWeight: "700", marginTop: 12, fontSize: 15 },
  caption: { color: sesame.text, marginTop: 8, fontSize: 16 },
  tapZone: { flex: 1 },
});
