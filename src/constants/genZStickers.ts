/** Preloaded Gen Z Vietnamese meme stickers for close-friends chat */
export type GenZSticker = {
  id: string;
  kind: "phrase" | "character";
  label: string;
  /** Display text for phrase stickers; emoji for character */
  display: string;
  bg: string;
};

export const GEN_Z_STICKERS: GenZSticker[] = [
  { id: "peak", kind: "phrase", label: "Peak vcl", display: "Peak vcl 🔥", bg: "#2d1f4e" },
  { id: "wow", kind: "phrase", label: "Chưa đủ wow", display: "Chưa đủ wow 😮", bg: "#1a3a2f" },
  { id: "hpde", kind: "phrase", label: "HPDE là ngon luôn", display: "HPDE là ngon luôn", bg: "#3a2010" },
  { id: "trum", kind: "phrase", label: "Trùm zịt", display: "Trùm zịt 🦆", bg: "#1f2a4a" },
  { id: "slay", kind: "phrase", label: "Slay không kịp", display: "Slay không kịp ✨", bg: "#4a1a3a" },
  { id: "cringe", kind: "phrase", label: "Cringe vcl", display: "Cringe vcl 💀", bg: "#2a2a2a" },
  { id: "anime1", kind: "character", label: "Shocked cat", display: "😺💥", bg: "#ff9ecd" },
  { id: "anime2", kind: "character", label: "Crying laugh", display: "🤣🫠", bg: "#9ec5ff" },
  { id: "anime3", kind: "character", label: "Sigma stare", display: "🗿😤", bg: "#c5ff9e" },
  { id: "anime4", kind: "character", label: "Meltdown", display: "🔥🧸", bg: "#ffd49e" },
];
