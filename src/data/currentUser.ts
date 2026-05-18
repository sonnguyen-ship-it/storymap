import type { CurrentUser } from "../types/feed";
import { DEMO_USER_ID } from "../config/env";

export const CURRENT_USER: CurrentUser = {
  id: DEMO_USER_ID,
  name: "Minh Nguyen",
  initials: "MN",
  avatarBg: "#ECFEFF",
  avatarColor: "#0891B2",
  companyName: "Saigon Freight Co.",
  companyCategory: "Logistics",
  verified: true,
  district: "District 7",
  capabilities: ["Cold chain", "Last-mile", "Cross-border"],
  zalo: "minh-saigonfreight",
  facebook: "saigonfreight",
  phone: "+84 90 123 4567",
  staffSize: "45–80",
};
