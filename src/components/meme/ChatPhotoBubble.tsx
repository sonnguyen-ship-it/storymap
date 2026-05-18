import { Image, StyleSheet, View } from "react-native";
import { border, radii } from "../../constants/theme";

type Props = {
  photoUri: string;
  outgoing: boolean;
};

export function ChatPhotoBubble({ photoUri, outgoing }: Props) {
  return (
    <View
      style={[
        styles.wrap,
        outgoing ? styles.outgoing : styles.incoming,
      ]}
    >
      <Image source={{ uri: photoUri }} style={styles.image} resizeMode="cover" />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    maxWidth: "78%",
    borderWidth: border.width,
    borderColor: "#141414",
    borderRadius: radii.md,
    overflow: "hidden",
    marginVertical: 4,
  },
  incoming: { alignSelf: "flex-start" },
  outgoing: { alignSelf: "flex-end" },
  image: {
    width: 220,
    height: 280,
  },
});
