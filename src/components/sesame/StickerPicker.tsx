import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { GEN_Z_STICKERS, type GenZSticker } from "../../constants/genZStickers";
import { sesame } from "../../constants/sesameTheme";
import { sesameCopy } from "../../constants/sesameCopy";

type Props = {
  onSelect: (sticker: GenZSticker) => void;
};

export function StickerPicker({ onSelect }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{sesameCopy.friends.stickers}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {GEN_Z_STICKERS.map((sticker) => (
          <Pressable
            key={sticker.id}
            style={[styles.chip, { backgroundColor: sticker.bg }]}
            onPress={() => onSelect(sticker)}
          >
            <Text style={styles.chipText}>{sticker.display}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderTopWidth: 1,
    borderTopColor: sesame.border,
    paddingTop: 10,
    paddingBottom: 6,
  },
  label: {
    fontSize: 11,
    color: sesame.muted,
    paddingHorizontal: 16,
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  scroll: { paddingHorizontal: 12, gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    maxWidth: 200,
  },
  chipText: {
    color: sesame.text,
    fontSize: 14,
    fontWeight: "600",
  },
});
