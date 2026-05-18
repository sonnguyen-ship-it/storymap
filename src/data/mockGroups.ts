import type { FeedGroup } from "../types/feed";

export const MOCK_GROUPS: FeedGroup[] = [
  { id: "g-hcm", name: "B2B Sài Gòn", icon: "business" },
  { id: "g-logistics", name: "Logistics & Chuỗi cung ứng", icon: "cube" },
  { id: "g-startup", name: "Startup Việt", icon: "rocket" },
];

export const DEFAULT_GROUP = MOCK_GROUPS[0]!;
