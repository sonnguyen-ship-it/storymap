import type { NavigatorScreenParams } from "@react-navigation/native";
import type { PostLabel } from "./feed";
import type { MemeOverlayData } from "./feed";

export type MemeEditorParams = {
  photoUri: string;
  mode: "feed" | "message";
  threadId?: string;
  initialOverlay?: MemeOverlayData;
};

export type FeedStackParamList = {
  Feed: { tag?: string; focusTag?: string } | undefined;
  PhotoPost: undefined;
  Compose: undefined;
  MemeEditor: MemeEditorParams;
};

export type MessagesStackParamList = {
  Inbox: undefined;
  Thread: { threadId: string; draft?: string };
  MemeEditor: MemeEditorParams;
};

export type RootTabParamList = {
  FeedTab: NavigatorScreenParams<FeedStackParamList>;
  MessagesTab: NavigatorScreenParams<MessagesStackParamList>;
  Post: undefined;
  Saved: undefined;
  Me: undefined;
};

export type LabelFilter = PostLabel | "all";
