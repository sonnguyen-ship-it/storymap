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
import { ChatMemeBubble } from "../../components/meme/ChatMemeBubble";
import { ChatPhotoBubble } from "../../components/meme/ChatPhotoBubble";
import { StickerPicker } from "../../components/sesame/StickerPicker";
import { copy } from "../../constants/copy";
import { SESAME_TAB_COLORS } from "../../constants/sesameTabs";
import { sesame } from "../../constants/sesameTheme";
import { useMessages } from "../../context/MessagesContext";
import { openCamera } from "../../utils/openCamera";
import type { SesameStackParamList } from "../../types/sesameNavigation";
import type { ChatMessage } from "../../types/messages";

type Props = NativeStackScreenProps<SesameStackParamList, "MessageThread">;

export function SesameMessageThreadScreen({ navigation, route }: Props) {
  const { threadId, draft: draftParam } = route.params;
  const { threads, getMessages, sendText, sendPhoto, sendSticker } = useMessages();
  const thread = threads.find((t) => t.id === threadId);
  const messages = getMessages(threadId);
  const [draft, setDraft] = useState(draftParam ?? "");
  const [showStickers, setShowStickers] = useState(false);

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

  if (!thread) return null;

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <Ionicons name="chevron-back" size={24} color={sesame.text} />
        </Pressable>
        <Text style={styles.topName}>{thread.name}</Text>
        <Pressable onPress={() => setShowStickers((v) => !v)} hitSlop={12}>
          <Ionicons
            name={showStickers ? "happy" : "happy-outline"}
            size={24}
            color={sesame.accent}
          />
        </Pressable>
      </View>

      <FlatList
        data={messages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <MessageBubble msg={item} />}
      />

      {showStickers ? (
        <StickerPicker
          onSelect={(sticker) => {
            sendSticker(threadId, sticker);
            setShowStickers(false);
          }}
        />
      ) : null}

      <View style={styles.composer}>
        <Pressable style={styles.cameraBtn} onPress={cameraPhoto}>
          <Ionicons name="camera" size={20} color="#FFFFFF" />
        </Pressable>
        <TextInput
          style={styles.input}
          value={draft}
          onChangeText={setDraft}
          placeholder={copy.messages.messagePlaceholder}
          placeholderTextColor={sesame.muted}
          multiline
        />
        <Pressable style={styles.sendBtn} onPress={send}>
          <Text style={styles.sendText}>{copy.messages.send}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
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
          styles.stickerBubble,
          { backgroundColor: msg.bg },
          msg.outgoing ? styles.outgoing : styles.incoming,
        ]}
      >
        <Text style={styles.stickerText}>{msg.display}</Text>
      </View>
    );
  }
  return (
    <View
      style={[
        styles.textBubble,
        msg.outgoing ? styles.outgoing : styles.incoming,
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            color: msg.outgoing
              ? sesame.bubbleOutgoingText
              : sesame.bubbleIncomingText,
          },
        ]}
      >
        {msg.text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: sesame.bg },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: sesame.border,
    backgroundColor: sesame.surface,
  },
  topName: { flex: 1, color: sesame.text, fontSize: 17, fontWeight: "700" },
  list: { padding: 12, paddingBottom: 8 },
  bubbleWrap: { marginVertical: 4 },
  textBubble: {
    maxWidth: "80%",
    padding: 12,
    borderRadius: 16,
    marginVertical: 4,
  },
  stickerBubble: {
    maxWidth: "85%",
    padding: 14,
    borderRadius: 18,
    marginVertical: 4,
  },
  stickerText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
  outgoing: {
    alignSelf: "flex-end",
    backgroundColor: sesame.bubbleOutgoing,
  },
  incoming: {
    alignSelf: "flex-start",
    backgroundColor: sesame.bubbleIncoming,
  },
  text: { fontSize: 15 },
  composer: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    padding: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: sesame.border,
    backgroundColor: sesame.surface,
  },
  cameraBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: SESAME_TAB_COLORS.friends,
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    backgroundColor: sesame.fill,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: sesame.text,
    fontSize: 15,
  },
  sendBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  sendText: { color: SESAME_TAB_COLORS.friends, fontWeight: "700" },
});
