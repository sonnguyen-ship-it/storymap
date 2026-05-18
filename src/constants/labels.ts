import type { PostLabel } from "../types/feed";
import { copy } from "./copy";
import { colors } from "./theme";

export type LabelConfig = {
  key: PostLabel;
  label: string;
  shortLabel: string;
  color: string;
  background: string;
  primaryAction: string | null;
  icon: keyof typeof import("@expo/vector-icons").Ionicons.glyphMap;
};

const L = colors.label;

export const POST_LABELS: LabelConfig[] = [
  {
    key: "vendor",
    label: copy.labels.vendor,
    shortLabel: copy.labels.vendorShort,
    color: L.vendor.fg,
    background: L.vendor.bg,
    primaryAction: "Gửi hồ sơ công ty",
    icon: "storefront-outline",
  },
  {
    key: "partner",
    label: copy.labels.partner,
    shortLabel: copy.labels.partnerShort,
    color: L.partner.fg,
    background: L.partner.bg,
    primaryAction: "Bày tỏ quan tâm",
    icon: "people-outline",
  },
  {
    key: "cofounder",
    label: copy.labels.cofounder,
    shortLabel: copy.labels.cofounderShort,
    color: L.cofounder.fg,
    background: L.cofounder.bg,
    primaryAction: "Bắt đầu trò chuyện",
    icon: "bulb-outline",
  },
  {
    key: "hiring",
    label: copy.labels.hiring,
    shortLabel: copy.labels.hiringShort,
    color: L.hiring.fg,
    background: L.hiring.bg,
    primaryAction: "Gửi hồ sơ của tôi",
    icon: "briefcase-outline",
  },
  {
    key: "openwork",
    label: copy.labels.openwork,
    shortLabel: copy.labels.openworkShort,
    color: L.openwork.fg,
    background: L.openwork.bg,
    primaryAction: "Liên hệ",
    icon: "person-outline",
  },
  {
    key: "offering",
    label: copy.labels.offering,
    shortLabel: copy.labels.offeringShort,
    color: L.offering.fg,
    background: L.offering.bg,
    primaryAction: "Gửi hồ sơ công ty",
    icon: "megaphone-outline",
  },
  {
    key: "general",
    label: copy.labels.general,
    shortLabel: copy.labels.generalShort,
    color: L.general.fg,
    background: L.general.bg,
    primaryAction: null,
    icon: "chatbubble-outline",
  },
];

export const LABEL_BY_KEY = Object.fromEntries(
  POST_LABELS.map((l) => [l.key, l]),
) as Record<PostLabel, LabelConfig>;

/** Compact pill text — avoids full intent labels stretching the feed header on first paint */
export const FILTER_CHIPS: { key: PostLabel | "all"; label: string }[] = [
  { key: "all", label: copy.labels.all },
  ...POST_LABELS.map((l) => ({ key: l.key, label: l.shortLabel })),
];

export const AVAILABLE_TAGS = [
  copy.tags.logistics,
  copy.tags.events,
  copy.tags.tech,
  copy.tags.fb,
  copy.tags.realEstate,
  copy.tags.importExport,
  copy.tags.manufacturing,
  copy.tags.distribution,
  copy.tags.b2b,
  copy.tags.freelance,
  copy.tags.fullTime,
  copy.tags.hanoi,
  copy.tags.urgent,
  copy.tags.remote,
] as const;
