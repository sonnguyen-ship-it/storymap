import type { NavigatorScreenParams } from "@react-navigation/native";
import type { ConnectorCategory, FriendStory } from "./sesame";

export type SesameTabParamList = {
  Instant: undefined;
  Friends: undefined;
  Dating: undefined;
  Jobs: undefined;
};

export type SesameStackParamList = {
  Main: NavigatorScreenParams<SesameTabParamList> | undefined;
  MessageThread: { threadId: string; draft?: string };
  StoryViewer: { story: FriendStory };
  ConnectorFlow: { category: ConnectorCategory };
  ConnectorResults: { category: ConnectorCategory };
};
