import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { GroupPicker } from "../components/GroupPicker";
import { NarrowFeedShell } from "../components/NarrowFeedShell";
import { SlashTagComposer } from "../components/SlashTagComposer";
import { copy } from "../constants/copy";
import { DEFAULT_GROUP } from "../data/mockGroups";
import { LABEL_BY_KEY, POST_LABELS } from "../constants/labels";
import { border, colors, radii, type } from "../constants/theme";
import { fonts } from "../constants/fonts";
import { useFeed } from "../context/FeedContext";
import { hasUncommittedSlashDraft } from "../utils/inlineTags";
import type { FeedStackParamList } from "../types/navigation";
import type { PostLabel } from "../types/feed";

type Props = NativeStackScreenProps<FeedStackParamList, "Compose">;

export function ComposeScreen({ navigation }: Props) {
  const { addPost, groups, showToast } = useFeed();
  const [label, setLabel] = useState<PostLabel | null>(null);
  const [body, setBody] = useState("");
  const [groupId, setGroupId] = useState(DEFAULT_GROUP.id);
  const [posting, setPosting] = useState(false);
  const [tagDraftOpen, setTagDraftOpen] = useState(false);

  const post = async () => {
    if (!label) {
      showToast(copy.compose.selectLabel);
      return;
    }
    if (!body.trim()) {
      showToast(copy.compose.writeFirst);
      return;
    }
    if (tagDraftOpen || hasUncommittedSlashDraft(body)) {
      showToast(copy.compose.finishTagBeforePost);
      return;
    }
    setPosting(true);
    await addPost(label, body.trim(), groupId);
    setPosting(false);
    navigation.goBack();
  };

  const pillColor = label ? LABEL_BY_KEY[label].color : colors.textSecondary;

  return (
    <NarrowFeedShell>
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <View style={styles.topBar}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
            <Ionicons name="close" size={26} color={colors.text} />
          </Pressable>
          <Text style={styles.title}>{copy.compose.title}</Text>
          <Pressable onPress={post} disabled={posting} hitSlop={12}>
            {posting ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Text style={styles.postBtn}>{copy.compose.post}</Text>
            )}
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.sectionLabel}>{copy.compose.intentLabel}</Text>
          <View style={styles.labelGrid}>
            {POST_LABELS.map((item) => {
              const selected = label === item.key;
              return (
                <Pressable
                  key={item.key}
                  style={[
                    styles.labelOption,
                    selected && {
                      borderColor: item.color,
                      backgroundColor: item.background,
                    },
                  ]}
                  onPress={() => setLabel(item.key)}
                >
                  <View
                    style={[styles.dot, { backgroundColor: item.color }]}
                  />
                  <Text
                    style={[
                      styles.labelOptionText,
                      selected && { color: item.color, fontWeight: "600" },
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.sectionLabel}>{copy.compose.yourPost}</Text>

          <SlashTagComposer
            value={body}
            onChange={setBody}
            hint={copy.compose.hint}
            placeholder={copy.compose.placeholder}
            previewLabel={copy.compose.preview}
            maxTagsMessage={copy.compose.maxTags}
            finishTagMessage={copy.compose.finishTag}
            chipColor={pillColor}
            inputMinHeight={120}
            onMaxTags={() => showToast(copy.compose.maxTags)}
            canAddTag={() => {
              if (!label) {
                return false;
              }
              return true;
            }}
            onBlocked={() => showToast(copy.compose.selectLabelFirst)}
            onDraftOpenChange={setTagDraftOpen}
            containerStyle={styles.composer}
          />

          <GroupPicker
            groups={groups}
            selectedId={groupId}
            onSelect={(g) => setGroupId(g.id)}
          />
        </ScrollView>
      </SafeAreaView>
    </NarrowFeedShell>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: border.width,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  title: {
    ...type.title,
    fontFamily: fonts.display,
    color: colors.ink,
  },
  postBtn: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.red,
    letterSpacing: -0.2,
  },
  scroll: {
    padding: 16,
    paddingBottom: 40,
  },
  sectionLabel: {
    ...type.micro,
    color: colors.textSecondary,
    marginBottom: 8,
    textTransform: "uppercase",
  },
  composer: {
    marginTop: 0,
    marginBottom: 12,
  },
  labelGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 20,
  },
  labelOption: {
    width: "48%",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: radii.md,
    borderWidth: border.width,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  labelOptionText: {
    flex: 1,
    fontSize: 12,
    color: colors.text,
  },
  textarea: {
    minHeight: 120,
    ...type.body,
    color: colors.bodyText,
    borderWidth: border.width,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: 14,
    marginBottom: 12,
    backgroundColor: colors.surface,
  },
  previewBlock: {
    marginBottom: 16,
    padding: 14,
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
  keywordsHeading: {
    marginTop: 4,
  },
  tagScroll: {
    gap: 8,
    paddingBottom: 8,
  },
  tagChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.pill,
    borderWidth: border.width,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  tagChipText: {
    fontSize: 13,
    fontWeight: "500",
  },
});
