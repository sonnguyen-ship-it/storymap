import { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { copy } from "../constants/copy";
import { getTagPillColors } from "../constants/tagPillColors";
import { border, colors, radii } from "../constants/theme";
import { normalizeTag } from "../utils/inlineTags";
import { formatTagSlug, isValidTagSlug } from "../utils/platformTags";

type Props = {
  tags: string[];
  tagCatalog: string[];
  pickerOpen: boolean;
  onTogglePicker: () => void;
  onAddTag: (tag: string) => void;
  onRemoveTag: (tag: string) => void;
  onClearAll: () => void;
  onInvalidCustom?: () => void;
};

export function FeedTagSearchBar({
  tags,
  tagCatalog,
  pickerOpen,
  onTogglePicker,
  onAddTag,
  onRemoveTag,
  onClearAll,
  onInvalidCustom,
}: Props) {
  const [customDraft, setCustomDraft] = useState("");

  const availableToAdd = useMemo(
    () =>
      tagCatalog.filter(
        (t) => !tags.some((active) => normalizeTag(active) === normalizeTag(t)),
      ),
    [tagCatalog, tags],
  );

  const submitCustom = () => {
    const slug = formatTagSlug(customDraft);
    if (!isValidTagSlug(slug)) {
      onInvalidCustom?.();
      return;
    }
    onAddTag(slug);
    setCustomDraft("");
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.bar}>
        <Pressable
          style={[styles.searchBtn, pickerOpen && styles.searchBtnActive]}
          onPress={onTogglePicker}
          accessibilityLabel={copy.feed.search}
          hitSlop={8}
        >
          <Ionicons
            name={pickerOpen ? "close" : "search-outline"}
            size={20}
            color={colors.ink}
          />
        </Pressable>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.pillScroll}
          contentContainerStyle={styles.pillScrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {tags.length === 0 ? (
            <Pressable onPress={onTogglePicker} style={styles.placeholderHit}>
              <Text style={styles.placeholder}>{copy.feed.searchPlaceholder}</Text>
            </Pressable>
          ) : (
            tags.map((tag) => {
              const tone = getTagPillColors(tag);
              return (
                <View
                  key={tag}
                  style={[
                    styles.activePill,
                    { backgroundColor: tone.bg, borderColor: colors.border },
                  ]}
                >
                  <Text style={[styles.activePillText, { color: tone.fg }]}>
                    {tag}
                  </Text>
                  <Pressable
                    onPress={() => onRemoveTag(tag)}
                    hitSlop={8}
                    accessibilityLabel={copy.feed.removeTag(tag)}
                  >
                    <Ionicons name="close-circle" size={16} color={tone.fg} />
                  </Pressable>
                </View>
              );
            })
          )}
        </ScrollView>

        {tags.length > 0 ? (
          <Pressable onPress={onClearAll} hitSlop={8} style={styles.clearBtn}>
            <Text style={styles.clearText}>{copy.feed.clearTags}</Text>
          </Pressable>
        ) : null}
      </View>

      {pickerOpen ? (
        <View style={styles.pickerPanel}>
          <View style={styles.customRow}>
            <TextInput
              style={styles.customInput}
              value={customDraft}
              onChangeText={setCustomDraft}
              placeholder={copy.feed.customTagPlaceholder}
              placeholderTextColor={colors.textTertiary}
              onSubmitEditing={submitCustom}
              returnKeyType="done"
              autoCapitalize="none"
            />
            <Pressable style={styles.customAddBtn} onPress={submitCustom}>
              <Text style={styles.customAddText}>{copy.feed.customTagAdd}</Text>
            </Pressable>
          </View>

          {availableToAdd.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.pickerScroll}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={styles.pickerLabel}>{copy.feed.addTag}</Text>
              {availableToAdd.map((tag) => {
                const tone = getTagPillColors(tag);
                return (
                  <Pressable
                    key={tag}
                    style={[
                      styles.pickerPill,
                      { backgroundColor: tone.bg, borderColor: colors.border },
                    ]}
                    onPress={() => onAddTag(tag)}
                  >
                    <Text style={[styles.pickerPillText, { color: tone.fg }]}>
                      {tag}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.surface,
    borderBottomWidth: border.width,
    borderBottomColor: colors.border,
  },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 8,
    paddingRight: 12,
    paddingVertical: 8,
    gap: 6,
  },
  searchBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: border.width,
    borderColor: colors.border,
    backgroundColor: colors.cream,
  },
  searchBtnActive: {
    backgroundColor: colors.chipInactiveBg,
  },
  pillScroll: {
    flex: 1,
    minWidth: 0,
  },
  pillScrollContent: {
    alignItems: "center",
    gap: 6,
    paddingVertical: 2,
  },
  placeholderHit: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  placeholder: {
    fontSize: 13,
    color: colors.inkFaint,
  },
  activePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingLeft: 10,
    paddingRight: 6,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: border.width,
  },
  activePillText: {
    fontSize: 13,
    fontWeight: "700",
  },
  clearBtn: {
    paddingHorizontal: 4,
    paddingVertical: 6,
  },
  clearText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.red,
  },
  pickerPanel: {
    paddingHorizontal: 12,
    paddingBottom: 10,
    gap: 8,
  },
  customRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  customInput: {
    flex: 1,
    borderWidth: border.width,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: colors.bodyText,
    backgroundColor: colors.cream,
  },
  customAddBtn: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radii.md,
    backgroundColor: colors.ink,
    borderWidth: border.width,
    borderColor: colors.border,
  },
  customAddText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.surface,
  },
  pickerScroll: {
    alignItems: "center",
    gap: 8,
  },
  pickerLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.6,
    color: colors.inkMuted,
    marginRight: 4,
  },
  pickerPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: border.width,
  },
  pickerPillText: {
    fontSize: 13,
    fontWeight: "600",
  },
});
