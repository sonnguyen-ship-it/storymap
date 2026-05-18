import type { CompositeScreenProps } from "@react-navigation/native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useMessages } from "../context/MessagesContext";
import type { ChatThread } from "../types/messages";
import type { ConnectorCategory, SesameTabKind } from "../types/sesame";
import type { SesameStackParamList, SesameTabParamList } from "../types/sesameNavigation";

export type SesameTabScreenProps<T extends keyof SesameTabParamList> =
  CompositeScreenProps<
    BottomTabScreenProps<SesameTabParamList, T>,
    NativeStackScreenProps<SesameStackParamList>
  >;

export function useTabConnections(tab: SesameTabKind) {
  const { ready, getThreadsForTab } = useMessages();
  const threads = getThreadsForTab(tab);
  return { ready, threads };
}

export function openConnection(
  navigation: SesameTabScreenProps<keyof SesameTabParamList>["navigation"],
  thread: ChatThread,
) {
  const isSurvey =
    thread.name.toLowerCase().includes("khảo sát") && thread.connectorCategory;
  if (isSurvey) {
    navigation.navigate("ConnectorFlow", {
      category: thread.connectorCategory as ConnectorCategory,
    });
    return;
  }
  navigation.navigate("MessageThread", { threadId: thread.id });
}
