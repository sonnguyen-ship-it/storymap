import { Image, ScrollView, StyleSheet, View } from "react-native";
import { border, colors, radii } from "../constants/theme";
import { MemeOverlayCanvas } from "./meme/MemeOverlayCanvas";
import type { MemeOverlayData } from "../types/feed";

const THUMB = 108;
const GAP = 6;

type Props = {
  urls: string[];
  seed: string;
  memeOverlay?: MemeOverlayData;
};

export function PostMediaRow({ urls, seed, memeOverlay }: Props) {
  if (urls.length === 0) return null;

  const single = urls.length === 1;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scroll}
      style={styles.row}
    >
      {urls.map((uri, i) => (
        <View
          key={`${seed}-${i}`}
          style={[styles.thumbWrap, single && styles.thumbWrapSingle]}
        >
          {memeOverlay && i === 0 ? (
            <MemeOverlayCanvas
              photoUri={uri}
              overlay={memeOverlay}
              variant="compact"
            />
          ) : (
            <Image
              source={{ uri }}
              style={styles.thumb}
              resizeMode="cover"
              accessibilityLabel={`Post photo ${i + 1}`}
            />
          )}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    marginTop: 10,
    flexGrow: 0,
  },
  scroll: {
    flexDirection: "row",
    gap: GAP,
    paddingRight: 4,
  },
  thumbWrap: {
    width: THUMB,
    height: THUMB,
    borderRadius: radii.sm,
    overflow: "hidden",
    backgroundColor: colors.creamDark,
    borderWidth: border.width,
    borderColor: colors.border,
  },
  thumbWrapSingle: {
    width: THUMB * 1.75,
    height: THUMB,
  },
  thumb: {
    width: "100%",
    height: "100%",
  },
});
