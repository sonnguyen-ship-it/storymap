import { useCallback, useMemo, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { PhotoCaptionEditor } from "../components/feed/PhotoCaptionEditor";
import { copy } from "../constants/copy";
import { BLACK_PHOTO_PLACEHOLDER } from "../constants/photoPost";
import { AVAILABLE_TAGS } from "../constants/labels";
import { netnet } from "../constants/netnetTheme";
import { netnetFonts } from "../constants/netnetFonts";
import { useAuth } from "../context/AuthContext";
import { useAuthPrompt } from "../context/AuthPromptContext";
import { useNetNetFeed } from "../context/NetNetFeedContext";
import { openCamera } from "../utils/openCamera";
import { extractInlineTags, hasUncommittedSlashDraft } from "../utils/inlineTags";
import { mergeTagCatalog } from "../utils/platformTags";
import type { FeedStackParamList } from "../types/navigation";

type Props = NativeStackScreenProps<FeedStackParamList, "PhotoPost">;

const isWeb = Platform.OS === "web";

export function PhotoPostScreen({ navigation }: Props) {
  const { user, profileComplete } = useAuth();
  const { requireAuth } = useAuthPrompt();
  const { posts, addPhotoPost } = useNetNetFeed();

  useFocusEffect(
    useCallback(() => {
      if (user && profileComplete) return;
      navigation.goBack();
      requireAuth(() => navigation.navigate("PhotoPost"));
    }, [user, profileComplete, navigation, requireAuth]),
  );
  const [photoUri, setPhotoUri] = useState<string | null>(
    isWeb ? BLACK_PHOTO_PLACEHOLDER : null,
  );
  const [body, setBody] = useState("");
  const [posting, setPosting] = useState(false);
  const [tagDraftOpen, setTagDraftOpen] = useState(false);

  const tagCatalog = useMemo(() => {
    const fromPosts = posts.flatMap((p) => extractInlineTags(p.body));
    return mergeTagCatalog(AVAILABLE_TAGS, fromPosts);
  }, [posts]);

  const hasPhoto = photoUri != null;
  const showCapturedImage =
    hasPhoto && photoUri !== BLACK_PHOTO_PLACEHOLDER;

  const capture = useCallback(async () => {
    if (isWeb) {
      setPhotoUri(BLACK_PHOTO_PLACEHOLDER);
      return;
    }
    const uri = await openCamera();
    if (uri) setPhotoUri(uri);
  }, []);

  const post = useCallback(() => {
    if (!photoUri || !body.trim()) return;
    if (tagDraftOpen || hasUncommittedSlashDraft(body)) return;

    setPosting(true);
    addPhotoPost(photoUri, body.trim());
    navigation.navigate("Feed");
  }, [photoUri, body, tagDraftOpen, addPhotoPost, navigation]);

  const canPost =
    hasPhoto &&
    body.trim().length > 0 &&
    !tagDraftOpen &&
    !hasUncommittedSlashDraft(body);

  return (
    <View style={styles.root}>
      <View style={styles.viewfinder}>
        {showCapturedImage ? (
          <Image
            source={{ uri: photoUri }}
            style={styles.photo}
            resizeMode="cover"
          />
        ) : null}
      </View>

      <SafeAreaView style={styles.overlay} edges={["top", "bottom"]}>
        <View style={styles.header}>
          <Pressable
            onPress={() => navigation.goBack()}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Close"
          >
            <Ionicons name="close" size={28} color={netnet.postCanvasText} />
          </Pressable>
          <Pressable
            onPress={post}
            disabled={!canPost || posting}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Post"
          >
            <Text
              style={[
                styles.postBtn,
                (!canPost || posting) && styles.postBtnDisabled,
              ]}
            >
              {copy.compose.post}
            </Text>
          </Pressable>
        </View>

        <View style={styles.editorPanel}>
          <PhotoCaptionEditor
            value={body}
            onChange={setBody}
            tagCatalog={tagCatalog}
            onDraftOpenChange={setTagDraftOpen}
          />
        </View>

        <View style={styles.viewfinderSpacer} />

        {!isWeb ? (
          <View style={styles.shutterRow}>
            <Pressable
              style={styles.shutter}
              onPress={capture}
              accessibilityRole="button"
              accessibilityLabel="Take photo"
            >
              <View style={styles.shutterInner} />
            </Pressable>
          </View>
        ) : null}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#000",
  },
  viewfinder: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#000",
  },
  photo: {
    ...StyleSheet.absoluteFillObject,
  },
  overlay: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  postBtn: {
    fontFamily: netnetFonts.uiMedium,
    fontSize: 16,
    color: netnet.red,
  },
  postBtnDisabled: {
    opacity: 0.35,
  },
  editorPanel: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.08)",
  },
  viewfinderSpacer: {
    flex: 1,
  },
  shutterRow: {
    alignItems: "center",
    paddingBottom: 16,
  },
  shutter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 4,
    borderColor: netnet.postCanvasText,
    alignItems: "center",
    justifyContent: "center",
  },
  shutterInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: netnet.postCanvasText,
  },
});
