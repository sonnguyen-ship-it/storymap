import { useCallback, useMemo, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { copy } from "../../constants/copy";
import { netnet } from "../../constants/netnetTheme";
import { netnetFonts } from "../../constants/netnetFonts";
import type { Tag } from "../../types/post";
import {
  commitSlashTag,
  countInlineTags,
  getPendingSlashTag,
  hasCommittedTagAtEnd,
  insertInlineTag,
} from "../../utils/inlineTags";
import {
  buildTagSuggestions,
  formatTagSlug,
  mergeTagCatalog,
  type TagSuggestion,
} from "../../utils/platformTags";
import { getTagPillColors } from "../../constants/tagPillColors";
import { displayTagLabel } from "../../utils/postTags";
import { InlineBodyText } from "./InlineBodyText";

type Props = {
  value: string;
  onChange: (text: string) => void;
  tagCatalog: readonly string[];
  placeholder?: string;
  onDraftOpenChange?: (open: boolean) => void;
};

export function PhotoCaptionEditor({
  value,
  onChange,
  tagCatalog,
  placeholder = copy.photoPost.placeholder,
  onDraftOpenChange,
}: Props) {
  const inputRef = useRef<TextInput>(null);
  const [sessionTags, setSessionTags] = useState<string[]>([]);
  const [draftStart, setDraftStart] = useState<number | null>(null);

  const catalog = useMemo(
    () => mergeTagCatalog(tagCatalog, sessionTags),
    [tagCatalog, sessionTags],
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
    () => (pending ? buildTagSuggestions(pending.query, catalog) : []),
    [pending?.query, catalog, pending],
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

      const editedNearEnd =
        text.length >= prev.length && lastSlash >= prev.length - 1;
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
      if (countInlineTags(value, draftStart) >= 3) return;

      const slug = formatTagSlug(tag);
      registerTag(slug);

      if (pending) {
        onChange(commitSlashTag(value, pending.start, slug));
        setDraft(null);
        inputRef.current?.focus();
        return;
      }

      onChange(insertInlineTag(value, slug));
      inputRef.current?.focus();
    },
    [value, draftStart, pending, registerTag, onChange, setDraft],
  );

  const noopTag = useCallback((_tag: Tag) => {}, []);

  return (
    <View style={styles.wrap}>
      <TextInput
        ref={inputRef}
        style={styles.input}
        value={value}
        onChangeText={handleChange}
        placeholder={placeholder}
        placeholderTextColor="rgba(250, 247, 240, 0.4)"
        multiline
        textAlignVertical="top"
        autoCapitalize="sentences"
        autoFocus
      />

      {value.trim().length > 0 ? (
        <View style={styles.preview}>
          <InlineBodyText
            body={value}
            onTagPress={noopTag}
            variant="centered"
            onDark
          />
        </View>
      ) : null}

      {pending ? (
        <View style={styles.suggestBlock}>
          <Text style={styles.suggestHint}>{copy.compose.finishTag}</Text>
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

      {atTagLimit ? (
        <Text style={styles.limitNote}>{copy.compose.maxTags}</Text>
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
        { backgroundColor: tone.bg, borderColor: "rgba(255,255,255,0.25)" },
      ]}
      onPress={onPress}
    >
      <Text style={[styles.suggestPillText, { color: tone.fg }]}>
        {isCreate
          ? copy.feed.createTag(item.display)
          : `/${displayTagLabel(item.tag)}`}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  input: {
    fontFamily: netnetFonts.ui,
    fontSize: 17,
    lineHeight: 26,
    color: netnet.postCanvasText,
    minHeight: 72,
    maxHeight: 140,
    padding: 0,
  },
  preview: {
    paddingTop: 2,
  },
  suggestBlock: {
    gap: 8,
  },
  suggestHint: {
    fontFamily: netnetFonts.ui,
    fontSize: 11,
    color: "rgba(250, 247, 240, 0.55)",
    letterSpacing: 0.3,
  },
  suggestScroll: {
    gap: 8,
  },
  suggestPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: netnet.radii.pill,
    borderWidth: netnet.borderWidth,
  },
  suggestPillCreate: {
    borderStyle: "dashed",
    borderColor: netnet.red,
  },
  suggestPillText: {
    fontFamily: netnetFonts.uiMedium,
    fontSize: 13,
  },
  noMatch: {
    fontFamily: netnetFonts.ui,
    fontSize: 12,
    color: "rgba(250, 247, 240, 0.5)",
  },
  limitNote: {
    fontFamily: netnetFonts.ui,
    fontSize: 11,
    color: "rgba(250, 247, 240, 0.45)",
  },
});
