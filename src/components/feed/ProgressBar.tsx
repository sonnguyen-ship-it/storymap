import { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { useMobileFrame } from "../../context/MobileFrameContext";
import { netnet } from "../../constants/netnetTheme";

type Props = {
  active: boolean;
  paused: boolean;
  resetKey: number;
  onComplete: () => void;
};

export function ProgressBar({ active, paused, resetKey, onComplete }: Props) {
  const { topInset } = useMobileFrame();
  const widthAnim = useRef(new Animated.Value(0)).current;
  const layoutWidth = useRef(0);
  const animRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    widthAnim.setValue(0);
    if (!active || paused || layoutWidth.current <= 0) return;

    animRef.current?.stop();
    animRef.current = Animated.timing(widthAnim, {
      toValue: layoutWidth.current,
      duration: netnet.autoAdvanceMs,
      useNativeDriver: false,
    });
    animRef.current.start(({ finished }) => {
      if (finished) onComplete();
    });

    return () => {
      animRef.current?.stop();
    };
  }, [active, paused, resetKey, onComplete, widthAnim]);

  useEffect(() => {
    if (paused) {
      animRef.current?.stop();
    } else if (active && layoutWidth.current > 0) {
      widthAnim.stopAnimation((current) => {
        const remaining =
          ((layoutWidth.current - current) / layoutWidth.current) *
          netnet.autoAdvanceMs;
        if (remaining <= 0) return;
        animRef.current = Animated.timing(widthAnim, {
          toValue: layoutWidth.current,
          duration: remaining,
          useNativeDriver: false,
        });
        animRef.current.start(({ finished }) => {
          if (finished) onComplete();
        });
      });
    }
  }, [paused, active, onComplete, widthAnim]);

  if (!active) return null;

  return (
    <View
      style={[styles.track, { top: topInset }]}
      onLayout={(e) => {
        layoutWidth.current = e.nativeEvent.layout.width;
      }}
    >
      <Animated.View style={[styles.fill, { width: widthAnim }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    position: "absolute",
    left: 0,
    right: 0,
    height: netnet.progressH,
    backgroundColor: netnet.progressTrackDark,
    zIndex: 50,
  },
  fill: {
    height: netnet.progressH,
    backgroundColor: netnet.progressFillDark,
  },
});
