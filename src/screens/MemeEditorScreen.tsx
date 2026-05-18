import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { MemeEditorForm } from "../components/meme/MemeEditorForm";
import { NarrowFeedShell } from "../components/NarrowFeedShell";
import { copy } from "../constants/copy";
import { border, colors, type } from "../constants/theme";
import { fonts } from "../constants/fonts";
import { DEFAULT_GROUP } from "../data/mockGroups";
import { useFeed } from "../context/FeedContext";
import { useMessages } from "../context/MessagesContext";
import type { FeedStackParamList } from "../types/navigation";
import type { MessagesStackParamList } from "../types/navigation";
import { hasUncommittedSlashDraft } from "../utils/inlineTags";
import {
  DEFAULT_MEME_OVERLAY,
  type MemeOverlayData,
} from "../types/feed";
import type { FeedGroup } from "../types/feed";

type FeedProps = NativeStackScreenProps<FeedStackParamList, "MemeEditor">;
type MessageProps = NativeStackScreenProps<MessagesStackParamList, "MemeEditor">;
type Props = FeedProps | MessageProps;

function isMessageMode(
  params: FeedStackParamList["MemeEditor"] | MessagesStackParamList["MemeEditor"],
): params is MessagesStackParamList["MemeEditor"] {
  return params.mode === "message";
}

export function MemeEditorScreen({ navigation, route }: Props) {
  const { photoUri } = route.params;
  const messageMode = isMessageMode(route.params);
  const threadId = messageMode ? route.params.threadId : undefined;
  const initialOverlay = route.params.initialOverlay;

  const { groups, addMemePost, showToast: feedToast } = useFeed();
  const { sendMeme } = useMessages();

  const [overlay, setOverlay] = useState<MemeOverlayData>({
    ...DEFAULT_MEME_OVERLAY,
    ...initialOverlay,
  });
  const [caption, setCaption] = useState("");
  const [groupId, setGroupId] = useState(DEFAULT_GROUP.id);
  const [posting, setPosting] = useState(false);
  const [captionDraftOpen, setCaptionDraftOpen] = useState(false);

  const patchOverlay = (patch: Partial<MemeOverlayData>) => {
    setOverlay((prev) => ({ ...prev, ...patch }));
  };

  const canSubmit = messageMode
    ? Boolean(threadId) && Boolean(photoUri)
    : Boolean(groupId) && (Boolean(photoUri) || Boolean(caption.trim()));

  const submit = async () => {
    if (messageMode) {
      if (!threadId) return;
      setPosting(true);
      sendMeme(threadId, photoUri, overlay);
      setPosting(false);
      navigation.goBack();
      return;
    }

    if (!groupId) {
      feedToast(copy.meme.selectGroup);
      return;
    }
    if (!photoUri && !caption.trim()) {
      feedToast(copy.meme.addPhotoOrCaption);
      return;
    }
    if (captionDraftOpen || hasUncommittedSlashDraft(caption)) {
      feedToast(copy.compose.finishTagBeforePost);
      return;
    }
    const group = groups.find((g) => g.id === groupId) ?? DEFAULT_GROUP;
    setPosting(true);
    await addMemePost({
      photoUri,
      overlay,
      caption: caption.trim(),
      groupId: group.id,
      groupName: group.name,
      groupIcon: group.icon,
    });
    setPosting(false);
    navigation.popToTop();
  };

  const actionLabel = messageMode ? copy.meme.send : copy.meme.post;

  return (
    <NarrowFeedShell>
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <View style={styles.topBar}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
            <Ionicons name="close" size={26} color={colors.ink} />
          </Pressable>
          <Text style={styles.title}>
            {messageMode ? copy.meme.meme : copy.meme.newPost}
          </Text>
          <Pressable onPress={submit} disabled={posting || !canSubmit} hitSlop={12}>
            {posting ? (
              <ActivityIndicator size="small" color={colors.red} />
            ) : (
              <Text style={[styles.actionBtn, !canSubmit && styles.actionDisabled]}>
                {actionLabel}
              </Text>
            )}
          </Pressable>
        </View>

        <MemeEditorForm
          photoUri={photoUri}
          overlay={overlay}
          onOverlayChange={patchOverlay}
          caption={caption}
          onCaptionChange={messageMode ? undefined : setCaption}
          onCaptionMaxTags={
            messageMode ? undefined : () => feedToast(copy.meme.maxTags)
          }
          onCaptionDraftOpenChange={
            messageMode ? undefined : setCaptionDraftOpen
          }
          showCaption={!messageMode}
          showGroupPicker={!messageMode}
          groups={groups}
          groupId={groupId}
          onGroupSelect={(g: FeedGroup) => setGroupId(g.id)}
        />
      </SafeAreaView>
    </NarrowFeedShell>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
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
  actionBtn: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.red,
    letterSpacing: -0.2,
  },
  actionDisabled: { opacity: 0.4 },
});
