/**
 * Curated Unsplash photos — realistic, mobile crop (portrait).
 * Topics match Vietnamese B2B feed posts (logistics, furniture, cafe, freight).
 */
const q = "auto=format&fit=crop&w=900&h=1200&q=85";

export const mockPostPhotos = {
  /** MacBook M2 — laptop on desk, natural light */
  macbookM2:
    `https://images.unsplash.com/photo-1517336714731-489689fd1ca8?${q}`,
  /** Sofa / furniture workshop */
  sofaFactory:
    `https://images.unsplash.com/photo-1586021272133-366f253187bd?${q}`,
  /** Saigon-style café — evening, casual meetup */
  cafeThaoDien:
    `https://images.unsplash.com/photo-1445112254805-089a83ff0c7d?${q}`,
  /** Container port — import / logistics */
  portContainers:
    `https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?${q}`,
  /** Cargo ship / LCL freight */
  cargoShip:
    `https://images.unsplash.com/photo-1494414567841-9609a7755660?${q}`,
  /** Wooden pallets in warehouse */
  woodPallets:
    `https://images.unsplash.com/photo-1553415817-0746eca72da7?${q}`,
  /** Freight forwarding office / paperwork */
  logisticsOffice:
    `https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?${q}`,
  /** Small team startup office */
  startupOffice:
    `https://images.unsplash.com/photo-1522071820081-009f0129c71cb?${q}`,
  /** Living room sofa product shot */
  sofaProduct:
    `https://images.unsplash.com/photo-1555041469-a586c61ea9bc?${q}`,
} as const;

export type MockPhotoKey = keyof typeof mockPostPhotos;

export function photo(key: MockPhotoKey): string {
  return mockPostPhotos[key];
}
