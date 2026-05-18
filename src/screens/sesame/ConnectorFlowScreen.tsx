import { useMemo, useState } from "react";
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
import { sesameCopy } from "../../constants/sesameCopy";
import { sesame } from "../../constants/sesameTheme";
import { useConnector } from "../../context/ConnectorContext";
import type { SesameStackParamList } from "../../types/sesameNavigation";

type Props = NativeStackScreenProps<SesameStackParamList, "ConnectorFlow">;

export function ConnectorFlowScreen({ navigation, route }: Props) {
  const { category } = route.params;
  const { getCategory, answers, setAnswer, submitCategory, loading } = useConnector();
  const meta = getCategory(category);
  const accent = meta.color;
  const catAnswers = answers[category] ?? {};
  const [step, setStep] = useState(0);
  const question = meta.questions[step];

  const selected = useMemo(
    () => catAnswers[question?.id ?? ""] ?? [],
    [catAnswers, question?.id],
  );

  const toggle = (optionId: string) => {
    if (!question) return;
    if (question.multiSelect) {
      const next = selected.includes(optionId)
        ? selected.filter((id) => id !== optionId)
        : [...selected, optionId];
      setAnswer(category, question.id, next);
    } else {
      setAnswer(category, question.id, [optionId]);
    }
  };

  const canNext = selected.length > 0;
  const isLast = step >= meta.questions.length - 1;

  const goNext = async () => {
    if (!canNext) return;
    if (!isLast) {
      setStep((s) => s + 1);
      return;
    }
    await submitCategory(category);
    navigation.replace("ConnectorResults", { category });
  };

  if (!question) return null;

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <Ionicons name="chevron-back" size={24} color={sesame.text} />
        </Pressable>
        <Text style={styles.topTitle}>{meta.title}</Text>
        <Text style={styles.step}>
          {step + 1}/{meta.questions.length}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.prompt}>{question.prompt}</Text>
        {question.options.map((opt) => {
          const active = selected.includes(opt.id);
          return (
            <Pressable
              key={opt.id}
              style={[
                styles.option,
                active && {
                  borderColor: accent,
                  backgroundColor: accent + "1F",
                },
              ]}
              onPress={() => toggle(opt.id)}
            >
              <Text style={[styles.optionText, active && styles.optionTextActive]}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Pressable
        style={[
          styles.submit,
          { backgroundColor: accent },
          (!canNext || loading) && styles.submitDisabled,
        ]}
        onPress={goNext}
        disabled={!canNext || loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.submitText}>
            {isLast ? sesameCopy.connector.submit : "Tiếp"}
          </Text>
        )}
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: sesame.bg },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  topTitle: { flex: 1, color: sesame.text, fontSize: 17, fontWeight: "700" },
  step: { color: sesame.muted, fontSize: 14 },
  body: { padding: 20, paddingBottom: 40 },
  prompt: {
    color: sesame.text,
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 20,
    lineHeight: 28,
  },
  option: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: sesame.border,
    marginBottom: 10,
    backgroundColor: sesame.card,
  },
  optionText: { color: sesame.muted, fontSize: 16 },
  optionTextActive: { color: sesame.text, fontWeight: "600" },
  submit: {
    margin: 16,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  submitDisabled: { opacity: 0.5 },
  submitText: { color: "#FFFFFF", fontWeight: "700", fontSize: 16 },
});
