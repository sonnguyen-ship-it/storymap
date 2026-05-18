import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { InstantPhotoRow } from "../../components/sesame/InstantPhotoRow";
import { ConnectionsList } from "../../components/sesame/ConnectionsList";
import { SESAME_TAB_COLORS } from "../../constants/sesameTabs";
import { sesameCopy } from "../../constants/sesameCopy";
import { sesame, sesameRadii, sesameShadow } from "../../constants/sesameTheme";
import { useAuthPrompt } from "../../context/AuthPromptContext";
import { useInstantPhotos } from "../../context/InstantPhotosContext";
import { openConnection, useTabConnections } from "../../hooks/useTabConnections";
import type { SesameTabScreenProps } from "../../hooks/useTabConnections";
import { openCamera } from "../../utils/openCamera";
import type { InstantPhoto } from "../../types/sesame";

type Props = SesameTabScreenProps<"Instant">;

export function InstantTabScreen({ navigation }: Props) {
  const { requireAuth } = useAuthPrompt();
  const { ready: threadsReady, threads } = useTabConnections("instant");
  const {
    ready,
    unviewedFriends,
    viewingPhoto,
    setViewingPhoto,
    markViewed,
    captureAndSend,
  } = useInstantPhotos();
  const [sending, setSending] = useState(false);

  const openFriendPhoto = useCallback(
    (photo: InstantPhoto) => {
      setViewingPhoto(photo);
    },
    [setViewingPhoto],
  );

  const closeViewer = useCallback(async () => {
    if (viewingPhoto) await markViewed(viewingPhoto.id);
  }, [viewingPhoto, markViewed]);

  const capture = useCallback(() => {
    requireAuth(async () => {
      const uri = await openCamera();
      if (!uri) return;
      setSending(true);
      await captureAndSend(uri);
      setSending(false);
    });
  }, [requireAuth, captureAndSend]);

  const hasFriends = unviewedFriends.length > 0;
  const instantColor = SESAME_TAB_COLORS.instant;

  if (viewingPhoto) {
    return (
      <View style={styles.viewer}>
        <Image
          source={{ uri: viewingPhoto.imageUrl }}
          style={styles.viewerImage}
          resizeMode="cover"
        />
        <SafeAreaView style={styles.viewerOverlay} edges={["top", "bottom"]}>
          <Text style={styles.viewerLabel}>
            {sesameCopy.instant.from(viewingPhoto.authorName)}
          </Text>
          <Pressable style={styles.viewerClose} onPress={closeViewer}>
            <Text style={styles.viewerCloseText}>{sesameCopy.instant.viewed}</Text>
          </Pressable>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.topSection} edges={["top"]}>
        {hasFriends ? (
          <InstantPhotoRow photos={unviewedFriends} onPress={openFriendPhoto} />
        ) : null}
      </SafeAreaView>

      <View style={styles.cameraCenter}>
        {!ready ? (
          <ActivityIndicator color={instantColor} size="large" />
        ) : (
          <>
            <Pressable
              style={[styles.cameraFrame, { borderColor: instantColor + "55" }]}
              onPress={capture}
              disabled={sending}
              accessibilityLabel={sesameCopy.instant.capture}
            >
              {sending ? (
                <ActivityIndicator color={instantColor} size="large" />
              ) : (
                <Ionicons name="camera" size={72} color={instantColor} />
              )}
            </Pressable>
            <Text style={styles.hint}>
              {hasFriends
                ? "Chạm để chụp Instant"
                : sesameCopy.instant.emptyFriends}
            </Text>
          </>
        )}
      </View>

      <ConnectionsList
        title={sesameCopy.connections.instant}
        tab="instant"
        threads={threads}
        ready={threadsReady}
        compact
        onPressThread={(t) => openConnection(navigation, t)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: sesame.bg,
  },
  topSection: {
    flexShrink: 0,
    paddingBottom: 4,
  },
  cameraCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    paddingTop: 8,
    paddingBottom: 8,
    minHeight: 0,
  },
  cameraFrame: {
    width: 200,
    height: 250,
    borderRadius: sesameRadii.xl,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: sesame.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: sesame.surface,
    ...sesameShadow.soft,
  },
  hint: {
    color: sesame.muted,
    textAlign: "center",
    marginTop: 16,
    fontSize: 14,
    lineHeight: 20,
  },
  viewer: { flex: 1, backgroundColor: "#000" },
  viewerImage: { ...StyleSheet.absoluteFillObject },
  viewerOverlay: {
    flex: 1,
    justifyContent: "space-between",
    padding: 20,
    backgroundColor: "rgba(0,0,0,0.25)",
  },
  viewerLabel: { color: sesame.text, fontSize: 16, fontWeight: "600" },
  viewerClose: {
    alignSelf: "center",
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  viewerCloseText: { color: sesame.text, fontWeight: "600" },
});
