import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { copy } from "../constants/copy";
import { netnet } from "../constants/netnetTheme";
import { netnetFonts } from "../constants/netnetFonts";
import { useAuth } from "../context/AuthContext";

export function ProfileSetupScreen() {
  const { completeProfile, user } = useAuth();
  const [name, setName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companyCategory, setCompanyCategory] = useState("");
  const [district, setDistrict] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    setBusy(true);
    try {
      await completeProfile({ name, companyName, companyCategory, district });
    } catch {
      setError(copy.auth.errors.name_required);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.inner}>
        <Text style={styles.title}>{copy.auth.profileTitle}</Text>
        <Text style={styles.sub}>{copy.auth.profileSub}</Text>
        {user?.phone ? (
          <Text style={styles.phone}>{user.phone}</Text>
        ) : null}

        <Field label={copy.auth.nameLabel} value={name} onChangeText={setName} />
        <Field
          label={copy.auth.companyLabel}
          value={companyName}
          onChangeText={setCompanyName}
        />
        <Field
          label={copy.auth.categoryLabel}
          value={companyCategory}
          onChangeText={setCompanyCategory}
          placeholder="Logistics, F&B, Tech…"
        />
        <Field
          label={copy.auth.districtLabel}
          value={district}
          onChangeText={setDistrict}
          placeholder="Q.7, Cầu Giấy…"
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable
          style={[styles.btn, busy && styles.btnDisabled]}
          onPress={submit}
          disabled={busy}
        >
          {busy ? (
            <ActivityIndicator color={netnet.postCanvasText} />
          ) : (
            <Text style={styles.btnText}>{copy.auth.profileCta}</Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="rgba(250,247,240,0.35)"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: netnet.postCanvas },
  inner: { flex: 1, padding: 24, gap: 8 },
  title: {
    fontFamily: netnetFonts.uiMedium,
    fontSize: 22,
    color: netnet.postCanvasText,
    marginTop: 12,
  },
  sub: {
    fontFamily: netnetFonts.ui,
    fontSize: 14,
    lineHeight: 21,
    color: "rgba(250,247,240,0.55)",
    marginBottom: 4,
  },
  phone: {
    fontFamily: netnetFonts.ui,
    fontSize: 13,
    color: "rgba(250,247,240,0.4)",
    marginBottom: 12,
  },
  field: { marginTop: 6 },
  label: {
    fontFamily: netnetFonts.uiMedium,
    fontSize: 12,
    color: "rgba(250,247,240,0.65)",
    marginBottom: 4,
  },
  input: {
    fontFamily: netnetFonts.ui,
    fontSize: 16,
    color: netnet.postCanvasText,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    borderRadius: netnet.radii.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  error: {
    fontFamily: netnetFonts.ui,
    fontSize: 13,
    color: netnet.red,
    marginTop: 4,
  },
  btn: {
    marginTop: 16,
    backgroundColor: netnet.red,
    borderRadius: netnet.radii.pill,
    paddingVertical: 14,
    alignItems: "center",
  },
  btnDisabled: { opacity: 0.6 },
  btnText: {
    fontFamily: netnetFonts.uiMedium,
    fontSize: 16,
    color: netnet.postCanvasText,
  },
});
