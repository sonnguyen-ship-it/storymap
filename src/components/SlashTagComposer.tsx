import { useCallback, useMemo, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { copy } from "../constants/copy";
import { PostBodyInline } from "./PostBodyInline";
import { getTagPillColors } from "../constants/tagPillColors";
import { border, colors, radii, type } from "../constants/theme";
import {
  commitSlashTag,
  countInlineTags,
  getPendingSlashTag,
  hasCommittedTagAtEnd,
  insertInlineTag,
} from "../utils/inlineTags";
import {
  buildTagSuggestions,
  formatTagSlug,
  getDefaultTagCatalog,
  mergeTagCatalog,
  type TagSuggestion,
} from "../utils/platformTags";
import { useFeed } from "../context/FeedContext";
import { displayTagLabel } from "../utils/postTags";

type Props = {
  value: string;
  onChange: (text: string) => void;
  label?: string;
  hint: string;
  placeholder: string;
  previewLabel: string;
  maxTagsMessage: string;
  finishTagMessage?: string;
  chipColor?: string;
  inputMinHeight?: number;
  onMaxTags?: () => void;
  onDraftOpenChange?: (open: boolean) => void;
  canAddTag?: () => boolean;
  onBlocked?: () => void;
  showQuickInsert?: boolean;
  inputStyle?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
};

export function SlashTagComposer({
  value,
  onChange,
  label,
  hint,
  placeholder,
  previewLabel,
  maxTagsMessage,
  finishTagMessage,
  chipColor = colors.inkMuted,
  inputMinHeight = 72,
  onMaxTags,
  onDraftOpenChange,
  canAddTag,
  onBlocked,
  showQuickInsert = true,
  inputStyle,
  containerStyle,
}: Props) {
  const { posts } = useFeed();
  const inputRef = useRef<TextInput>(null);
  const [sessionTags, setSessionTags] = useState<string[]>([]);
  const [draftStart, setDraftStart] = useState<number | null>(null);

  const tagCatalog = useMemo(
    () => mergeTagCatalog(getDefaultTagCatalog(posts), sessionTags),
    [posts, sessionTags],
  );

  const setDraft = useCallback(
    (start: number | null) => {
      setDraftStart(start);
      onDraftOpenChange?.(start !== null);
    },
    [onDraftOpenChange],
  );

  const pending = getPendingSlashTag(value, draftStart);
  const suggestions = useMemo(
    () =>
      pending ? buildTagSuggestions(pending.query, tagCatalog) : [],
    [pending?.query, tagCatalog],
  );
  const atTagLimit = countInlineTags(value, draftStart) >= 3;

  const handleChange = useCallback(
    (text: string) => {
      const prev = value;
      onChange(text);

      if (draftStart !== null) {
        if (!text.slice(draftStart).startsWith("/")) {
          setDraft(null);
        }
        return;
      }

      if (!text.includes("/")) return;

      if (hasCommittedTagAtEnd(text)) return;

      const lastSlash = text.lastIndexOf("/");
      const tail = text.slice(lastSlash);
      const after = tail.slice(1);

      if (/^[^\s/]+\s+\S/.test(after)) return;

      const editedNearEnd = text.length >= prev.length && lastSlash >= prev.length - 1;
      if (editedNearEnd || text.endsWith("/")) {
        setDraft(lastSlash);
      }
    },
    [value, onChange, draftStart, setDraft],
  );

  const registerTag = useCallback((slug: string) => {
    setSessionTags((prev) => mergeTagCatalog([slug], prev));
  }, []);

  const applyTag = useCallback(
    (tag: string) => {
      if (canAddTag && !canAddTag()) {
        onBlocked?.();
        return;
      }
      if (countInlineTags(value, draftStart) >= 3) {
        onMaxTags?.();
        return;
      }

      const slug = formatTagSlug(tag);
      registerTag(slug);

      if (pending) {
        const next = commitSlashTag(value, pending.start, slug);
        onChange(next);
        setDraft(null);
        inputRef.current?.focus();
        return;
      }

      onChange(insertInlineTag(value, slug));
      inputRef.current?.focus();
    },
    [
      canAddTag,
      onBlocked,
      value,
      draftStart,
      onMaxTags,
      pending,
      registerTag,
      onChange,
      setDraft,
    ],
  );

  const showPreview = Boolean(value.trim() && previewLabel);
  const showQuickChips = showQuickInsert && !pending && !atTagLimit;

  return (
    <View style={[styles.wrap, containerStyle]}>
      {label ? <Text style={styles.controlLabel}>{label}</Text> : null}
      <Text style={styles.hint}>{hint}</Text>

      <TextInput
        ref={inputRef}
        style={[styles.input, { minHeight: inputMinHeight }, inputStyle]}
        value={value}
        onChangeText={handleChange}
        placeholder={placeholder}
        placeholderTextColor={colors.textTertiary}
        multiline
        textAlignVertical="top"
        autoCapitalize="sentences"
      />

      {pending ? (
        <View style={styles.draftBlock}>
          <Text style={styles.draftLabel}>{finishTagMessage}</Text>
          <View style={styles.draftHighlight}>
            <Text style={styles.draftHighlightText}>{pending.token}</Text>
          </View>
          {suggestions.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.suggestScroll}
              keyboardShouldPersistTaps="always"
            >
              {suggestions.map((item) => (
                <SuggestionPill
                  key={`${item.kind}-${item.tag}`}
                  item={item}
                  onPress={() => applyTag(item.tag)}
                />
              ))}
            </ScrollView>
          ) : (
            <Text style={styles.noMatch}>
              Gõ ít nhất 2 ký tự sau / để tạo thẻ mới.
            </Text>
          )}
        </View>
      ) : null}

      {showPreview ? (
        <View style={styles.previewBlock}>
          <Text style={styles.previewLabel}>{previewLabel}</Text>
          <PostBodyInline body={value} pendingStart={draftStart} />
        </View>
      ) : null}

      {showQuickChips ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tagScroll}
          keyboardShouldPersistTaps="handled"
        >
          {tagCatalog.map((tag) => (
            <Pressable
              key={tag}
              style={[styles.tagChip, { borderColor: chipColor }]}
              onPress={() => applyTag(tag)}
            >
              <Text style={[styles.tagChipText, { color: chipColor }]}>
                /{tag}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}

      {atTagLimit ? (
        <Text style={styles.limitNote}>{maxTagsMessage}</Text>
      ) : null}
    </View>
  );
}

function SuggestionPill({
  item,
  onPress,
}: {
  item: TagSuggestion;
  onPress: () => void;
}) {
  const tone = getTagPillColors(item.tag);
  const isCreate = item.kind === "create";
  return (
    <Pressable
      style={[
        styles.suggestPill,
        isCreate && styles.suggestPillCreate,
        { backgroundColor: tone.bg, borderColor: colors.border },
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={
        isCreate ? copy.feed.createTag(item.display) : `/${item.tag}`
      }
    >
      <Text style={[styles.suggestPillText, { color: tone.fg }]}>
        {isCreate
          ? copy.feed.createTag(item.display)
          : `/${displayTagLabel(item.tag)}`}
      </Text>
      <Text style={styles.suggestTap}>
        {isCreate ? "Chạm để tạo & tiếp tục gõ" : "Chạm để gắn"}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 8 },
  controlLabel: {
    ...type.micro,
    color: colors.inkMuted,
  },
  hint: {
    fontSize: 12,
    color: colors.textTertiary,
    marginTop: 4,
    marginBottom: 8,
    lineHeight: 17,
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
  draftBlock: {
    marginTop: 10,
    padding: 10,
    borderRadius: radii.md,
    borderWidth: border.width,
    borderColor: colors.border,
    backgroundColor: "#FFF8E6",
    gap: 8,
  },
  draftLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.inkMuted,
    letterSpacing: 0.3,
    textTransform: "uppercase",
  },
  draftHighlight: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: border.width,
    borderColor: colors.red,
    borderStyle: "dashed",
    backgroundColor: colors.surface,
  },
  draftHighlightText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.ink,
  },
  suggestScroll: {
    gap: 8,
    paddingTop: 2,
  },
  suggestPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.pill,
    borderWidth: border.width,
    alignItems: "center",
    gap: 2,
  },
  suggestPillCreate: {
    borderStyle: "dashed",
    borderColor: colors.red,
  },
  suggestPillText: {
    fontSize: 14,
    fontWeight: "700",
  },
  suggestTap: {
    fontSize: 9,
    fontWeight: "600",
    color: colors.inkMuted,
    letterSpacing: 0.2,
  },
  noMatch: {
    fontSize: 12,
    color: colors.inkMuted,
    lineHeight: 17,
  },
  previewBlock: {
    marginTop: 10,
    padding: 12,
    borderRadius: radii.md,
    backgroundColor: colors.chipInactiveBg,
  },
  previewLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.textTertiary,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    marginBottom: 8,
  },
  tagScroll: {
    gap: 8,
    paddingTop: 10,
    paddingBottom: 4,
  },
  tagChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.pill,
    borderWidth: border.width,
    backgroundColor: colors.surface,
  },
  tagChipText: {
    fontSize: 13,
    fontWeight: "500",
  },
  limitNote: {
    fontSize: 11,
    color: colors.inkMuted,
    marginTop: 4,
  },
});
