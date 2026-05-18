import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { InlineTagCaptionField } from "../InlineTagCaptionField";
import { GroupPicker } from "../GroupPicker";
import { MemeOverlayCanvas } from "./MemeOverlayCanvas";
import {
  MEME_FONT_SIZE_MAX,
  MEME_FONT_SIZE_MIN,
  MEME_TEXT_COLORS,
} from "../../constants/meme";
import { copy } from "../../constants/copy";
import { border, colors, radii, type } from "../../constants/theme";
import type { FeedGroup } from "../../types/feed";
import type { MemeOverlayData } from "../../types/feed";

type Props = {
  photoUri: string;
  overlay: MemeOverlayData;
  onOverlayChange: (patch: Partial<MemeOverlayData>) => void;
  caption?: string;
  onCaptionChange?: (text: string) => void;
  onCaptionMaxTags?: () => void;
  onCaptionDraftOpenChange?: (open: boolean) => void;
  showCaption?: boolean;
  showGroupPicker?: boolean;
  groups?: FeedGroup[];
  groupId?: string;
  onGroupSelect?: (group: FeedGroup) => void;
};

export function MemeEditorForm({
  photoUri,
  overlay,
  onOverlayChange,
  caption = "",
  onCaptionChange,
  onCaptionMaxTags,
  onCaptionDraftOpenChange,
  showCaption = true,
  showGroupPicker = false,
  groups = [],
  groupId = "",
  onGroupSelect,
}: Props) {
  const bumpSize = (delta: number) => {
    onOverlayChange({
      freeSize: Math.min(
        MEME_FONT_SIZE_MAX,
        Math.max(MEME_FONT_SIZE_MIN, overlay.freeSize + delta),
      ),
    });
  };

  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps="handled"
    >
      <MemeOverlayCanvas
        photoUri={photoUri}
        overlay={overlay}
        editing
        onOverlayChange={onOverlayChange}
      />

      <View style={styles.controls}>
        <Text style={styles.controlLabel}>{copy.meme.topText}</Text>
        <TextInput
          style={styles.input}
          value={overlay.topText}
          onChangeText={(topText) => onOverlayChange({ topText })}
          placeholder={copy.meme.topPlaceholder}
          placeholderTextColor={colors.textTertiary}
          autoCapitalize="characters"
        />

        <Text style={styles.controlLabel}>{copy.meme.bottomText}</Text>
        <TextInput
          style={styles.input}
          value={overlay.botText}
          onChangeText={(botText) => onOverlayChange({ botText })}
          placeholder={copy.meme.bottomPlaceholder}
          placeholderTextColor={colors.textTertiary}
          autoCapitalize="characters"
        />

        <Text style={styles.controlLabel}>{copy.meme.freeText}</Text>
        <TextInput
          style={styles.input}
          value={overlay.freeText}
          onChangeText={(freeText) => onOverlayChange({ freeText })}
          placeholder={copy.meme.freePlaceholder}
          placeholderTextColor={colors.textTertiary}
        />

        <View style={styles.sizeRow}>
          <Text style={styles.sizeLabel}>{copy.meme.size}</Text>
          <Pressable style={styles.sizeBtn} onPress={() => bumpSize(-2)}>
            <Text style={styles.sizeBtnText}>A−</Text>
          </Pressable>
          <Text style={styles.sizeValue}>{overlay.freeSize}px</Text>
          <Pressable style={styles.sizeBtn} onPress={() => bumpSize(2)}>
            <Text style={styles.sizeBtnText}>A+</Text>
          </Pressable>
        </View>

        <View style={styles.colorRow}>
          {MEME_TEXT_COLORS.map((c) => (
            <Pressable
              key={c.key}
              style={[
                styles.colorDot,
                { backgroundColor: c.value },
                overlay.freeColor === c.value && styles.colorDotActive,
              ]}
              onPress={() => onOverlayChange({ freeColor: c.value })}
              accessibilityLabel={c.label}
            />
          ))}
        </View>
      </View>

      {showCaption && onCaptionChange ? (
        <InlineTagCaptionField
          value={caption}
          onChange={onCaptionChange}
          label={copy.meme.captionOptional}
          hint={copy.meme.captionHint}
          placeholder={copy.meme.captionFeedPlaceholder}
          previewLabel={copy.compose.preview}
          maxTagsMessage={copy.meme.maxTags}
          finishTagMessage={copy.meme.finishTag}
          chipColor={colors.red}
          onMaxTags={onCaptionMaxTags}
          onDraftOpenChange={onCaptionDraftOpenChange}
        />
      ) : null}

      {showGroupPicker && onGroupSelect ? (
        <GroupPicker
          groups={groups}
          selectedId={groupId}
          onSelect={onGroupSelect}
        />
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 40 },
  controls: { marginTop: 16, gap: 8 },
  controlLabel: {
    ...type.micro,
    color: colors.inkMuted,
    marginTop: 8,
  },
  input: {
    borderWidth: border.width,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    ...type.body,
    color: colors.bodyText,
    backgroundColor: colors.surface,
  },
  sizeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 8,
  },
  sizeLabel: { fontSize: 14, color: colors.inkMuted },
  sizeBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.md,
    borderWidth: border.width,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  sizeBtnText: { fontSize: 15, fontWeight: "700", color: colors.ink },
  sizeValue: { fontSize: 14, color: colors.textTertiary, minWidth: 48 },
  colorRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
    marginBottom: 4,
  },
  colorDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "transparent",
  },
  colorDotActive: {
    borderColor: colors.ink,
  },
});
