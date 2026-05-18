import { useEffect, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { ChatMemeBubble } from "../components/meme/ChatMemeBubble";
import { ChatPhotoBubble } from "../components/meme/ChatPhotoBubble";
import { NarrowFeedShell } from "../components/NarrowFeedShell";
import { copy } from "../constants/copy";
import { fonts } from "../constants/fonts";
import { border, colors, radii, type } from "../constants/theme";
import { useMessages } from "../context/MessagesContext";
import { openCamera } from "../utils/openCamera";
import type { MessagesStackParamList } from "../types/navigation";
import type { ChatMessage } from "../types/messages";

type Props = NativeStackScreenProps<MessagesStackParamList, "Thread">;

export function MessageThreadScreen({ navigation, route }: Props) {
  const { threadId, draft: draftParam } = route.params;
  const { threads, getMessages, sendText, sendPhoto } = useMessages();
  const thread = threads.find((t) => t.id === threadId);
  const messages = getMessages(threadId);
  const [draft, setDraft] = useState(draftParam ?? "");

  useEffect(() => {
    if (draftParam) setDraft(draftParam);
  }, [threadId, draftParam]);

  const send = () => {
    sendText(threadId, draft);
    setDraft("");
  };

  const cameraPhoto = async () => {
    const uri = await openCamera();
    if (uri) sendPhoto(threadId, uri);
  };

  if (!thread) {
    return null;
  }

  return (
    <NarrowFeedShell>
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <View style={styles.topBar}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
            <Ionicons name="chevron-back" size={24} color={colors.ink} />
          </Pressable>
          <View style={styles.topMeta}>
            <Text style={styles.topName}>{thread.name}</Text>
          </View>
          <View style={styles.topSpacer} />
        </View>

        <FlatList
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => <MessageBubble msg={item} />}
          ListEmptyComponent={
            <Text style={styles.emptyHint}>{copy.messages.cameraOnly}</Text>
          }
        />

        <View style={styles.composer}>
          <Pressable
            style={styles.cameraBtn}
            onPress={cameraPhoto}
            accessibilityLabel={copy.a11y.cameraMeme}
          >
            <Ionicons name="camera" size={20} color={colors.surface} />
          </Pressable>
          <TextInput
            style={styles.input}
            value={draft}
            onChangeText={setDraft}
            placeholder={copy.messages.messagePlaceholder}
            placeholderTextColor={colors.textTertiary}
            multiline
          />
          <Pressable style={styles.sendBtn} onPress={send}>
            <Text style={styles.sendText}>{copy.messages.send}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </NarrowFeedShell>
  );
}

function MessageBubble({ msg }: { msg: ChatMessage }) {
  if (msg.type === "photo") {
    return (
      <View style={styles.bubbleWrap}>
        <ChatPhotoBubble photoUri={msg.photoUri} outgoing={msg.outgoing} />
      </View>
    );
  }

  if (msg.type === "meme") {
    return (
      <View style={styles.bubbleWrap}>
        <ChatMemeBubble
          photoUri={msg.photoUri}
          overlay={msg.overlay}
          outgoing={msg.outgoing}
        />
      </View>
    );
  }

  if (msg.type === "sticker") {
    return (
      <View
        style={[
          styles.textBubble,
          { backgroundColor: msg.bg, borderColor: "transparent" },
          msg.outgoing ? styles.textOutgoing : styles.textIncoming,
        ]}
      >
        <Text style={[styles.textBody, { color: colors.surface, fontWeight: "700" }]}>
          {msg.display}
        </Text>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.textBubble,
        msg.outgoing ? styles.textOutgoing : styles.textIncoming,
      ]}
    >
      <Text style={[styles.textBody, msg.outgoing && styles.textBodyOut]}>
        {msg.text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: border.width,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
    gap: 8,
  },
  topMeta: { flex: 1 },
  topSpacer: { width: 24 },
  topName: {
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.ink,
  },
  list: {
    padding: 12,
    gap: 10,
    flexGrow: 1,
  },
  emptyHint: {
    ...type.bodySmall,
    color: colors.textTertiary,
    textAlign: "center",
    marginTop: 24,
  },
  bubbleWrap: {
    marginVertical: 4,
  },
  textBubble: {
    maxWidth: "82%",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: border.width,
    borderColor: colors.border,
    borderRadius: radii.md,
    marginVertical: 2,
  },
  textIncoming: {
    alignSelf: "flex-start",
    backgroundColor: colors.surface,
  },
  textOutgoing: {
    alignSelf: "flex-end",
    backgroundColor: colors.ink,
  },
  textBody: {
    ...type.bodySmall,
    color: colors.bodyText,
  },
  textBodyOut: {
    color: colors.surface,
  },
  composer: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    padding: 10,
    paddingBottom: 12,
    borderTopWidth: border.width,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  cameraBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.red,
    borderWidth: border.width,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    borderWidth: border.width,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    ...type.body,
    color: colors.bodyText,
    backgroundColor: colors.cream,
  },
  sendBtn: {
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  sendText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.red,
  },
});
