import { useCallback, useMemo, useRef } from "react";
import { Animated, PanResponder, StyleSheet } from "react-native";
import { FeedTopBar } from "./FeedTopBar";
import { FullScreenPostLayout } from "./FullScreenPostLayout";
import { HeartFlash } from "./HeartFlash";
import { PauseRing } from "./PauseRing";
import { ProgressBar } from "./ProgressBar";
import { netnet } from "../../constants/netnetTheme";
import type { PersonTag, Post, Tag } from "../../types/post";

type Props = {
  post: Post;
  postKey: number;
  paused: boolean;
  heartFlashKey: number;
  onPauseChange: (paused: boolean) => void;
  onSave: () => void;
  onHeartFlash: () => void;
  onNext: () => void;
  onAutoAdvance: () => void;
  onMessage: () => void;
  onPosterPress: () => void;
  onTagPress: (tag: Tag) => void;
  onPersonPress: (person: PersonTag) => void;
};

const HOLD_MS = 180;
const DOUBLE_TAP_MS = 300;
/** Min drag before we treat the gesture as a swipe (not a tap) */
const SWIPE_ACTIVATE_PX = 14;
/** Min release distance to advance */
const SWIPE_COMMIT_PX = 52;

export function PostRenderer({
  post,
  postKey,
  paused,
  heartFlashKey,
  onPauseChange,
  onSave,
  onHeartFlash,
  onNext,
  onAutoAdvance,
  onMessage,
  onPosterPress,
  onTagPress,
  onPersonPress,
}: Props) {
  const opacity = useRef(new Animated.Value(1)).current;
  const lastTap = useRef(0);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holding = useRef(false);
  const swipeGesture = useRef(false);

  const fadeToNext = useCallback(() => {
    Animated.sequence([
      Animated.timing(opacity, {
        toValue: 0,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 120,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity]);

  const handleSave = useCallback(() => {
    onSave();
    onHeartFlash();
  }, [onSave, onHeartFlash]);

  const handleScreenPress = useCallback(() => {
    if (swipeGesture.current) return;
    const now = Date.now();
    if (now - lastTap.current < DOUBLE_TAP_MS) {
      lastTap.current = 0;
      handleSave();
      return;
    }
    lastTap.current = now;
  }, [handleSave]);

  const handlePressIn = useCallback(() => {
    holdTimer.current = setTimeout(() => {
      holding.current = true;
      onPauseChange(true);
    }, HOLD_MS);
  }, [onPauseChange]);

  const handlePressOut = useCallback(() => {
    if (holdTimer.current) {
      clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
    if (holding.current) {
      holding.current = false;
      onPauseChange(false);
    }
  }, [onPauseChange]);

  const handleNext = useCallback(() => {
    fadeToNext();
    onNext();
  }, [fadeToNext, onNext]);

  const handleAutoComplete = useCallback(() => {
    fadeToNext();
    onAutoAdvance();
  }, [fadeToNext, onAutoAdvance]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_, g) => {
          const ax = Math.abs(g.dx);
          const ay = Math.abs(g.dy);
          return (
            (ay > SWIPE_ACTIVATE_PX && ay > ax) ||
            (ax > SWIPE_ACTIVATE_PX && ax > ay)
          );
        },
        onMoveShouldSetPanResponderCapture: (_, g) => {
          const ax = Math.abs(g.dx);
          const ay = Math.abs(g.dy);
          return (
            (ay > SWIPE_ACTIVATE_PX && ay > ax) ||
            (ax > SWIPE_ACTIVATE_PX && ax > ay)
          );
        },
        onPanResponderGrant: () => {
          swipeGesture.current = false;
        },
        onPanResponderMove: (_, g) => {
          if (
            Math.abs(g.dy) > SWIPE_ACTIVATE_PX ||
            Math.abs(g.dx) > SWIPE_ACTIVATE_PX
          ) {
            swipeGesture.current = true;
          }
        },
        onPanResponderRelease: (_, g) => {
          const swipeUp =
            g.dy < -SWIPE_COMMIT_PX && Math.abs(g.dy) > Math.abs(g.dx);
          const swipeLeft =
            g.dx < -SWIPE_COMMIT_PX && Math.abs(g.dx) > Math.abs(g.dy);
          if (swipeUp || swipeLeft) {
            swipeGesture.current = true;
            handleNext();
            setTimeout(() => {
              swipeGesture.current = false;
            }, 120);
            return;
          }
          swipeGesture.current = false;
        },
        onPanResponderTerminate: () => {
          swipeGesture.current = false;
        },
      }),
    [handleNext],
  );

  return (
    <Animated.View style={[styles.root, { opacity }]} {...panResponder.panHandlers}>
      <ProgressBar
        active
        paused={paused}
        resetKey={postKey}
        onComplete={handleAutoComplete}
      />

      <FeedTopBar onDark />

      <HeartFlash trigger={heartFlashKey} />
      <PauseRing visible={paused} />

      <FullScreenPostLayout
        post={post}
        onPosterPress={onPosterPress}
        onTagPress={onTagPress}
        onPersonPress={onPersonPress}
        onSave={handleSave}
        onMessage={onMessage}
        onNext={handleNext}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handleScreenPress}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: netnet.postCanvas,
  },
});
