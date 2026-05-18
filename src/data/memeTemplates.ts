import type { MemeTemplate } from "../types/messages";
import type { MemeOverlayData } from "../types/feed";

const base = (patch: Partial<MemeOverlayData>): MemeOverlayData => ({
  topText: "",
  botText: "",
  freeText: "",
  freeX: 50,
  freeY: 50,
  freeSize: 20,
  freeColor: "#FFFFFF",
  ...patch,
});

/** Default sticker when tapping Post (+) on the feed */
export const DEFAULT_FEED_MEME = {
  imageUrl: "https://picsum.photos/seed/netnet-feed-meme/600/600",
  overlay: base({
    topText: "KHI SẾP HỎI",
    botText: "TIẾN ĐỘ ĐÂU",
    freeText: "",
  }),
} as const;

/** Pre-loaded meme stickers for Messages */
export const MEME_TEMPLATES: MemeTemplate[] = [
  {
    id: "okie",
    label: "Okie!",
    imageUrl: "https://picsum.photos/seed/netnet-meme-okie/600/600",
    overlay: base({
      botText: "OKIE!",
      freeText: "",
    }),
  },
  {
    id: "davang",
    label: "Đá vang...",
    imageUrl: "https://picsum.photos/seed/netnet-meme-davang/600/600",
    overlay: base({
      topText: "ĐÁ VANG",
      botText: "...",
    }),
  },
  {
    id: "hengap",
    label: "Hẹn gặp!",
    imageUrl: "https://picsum.photos/seed/netnet-meme-hen/600/600",
    overlay: base({
      topText: "HẸN",
      botText: "GẶP!",
    }),
  },
  {
    id: "ukila",
    label: "U kìa!",
    imageUrl: "https://picsum.photos/seed/netnet-meme-uk/600/600",
    overlay: base({
      freeText: "U KÌA!",
      freeX: 52,
      freeY: 48,
      freeSize: 24,
      freeColor: "#FACC15",
    }),
  },
  {
    id: "thua",
    label: "Thua thôi",
    imageUrl: "https://picsum.photos/seed/netnet-meme-thua/600/600",
    overlay: base({
      topText: "THUA",
      botText: "THÔI",
    }),
  },
];
