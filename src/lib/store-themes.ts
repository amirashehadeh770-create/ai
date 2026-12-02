/**
 * Per-store storefront designs. Stores not listed here use the default
 * ("classic") layout. Keyed by slug so no database change is needed.
 */
export type ShowroomVehicle = "motorcycle" | "car";

export type StoreTheme =
  | { variant: "classic" }
  | {
      variant: "showroom";
      /** Accent used for buttons and highlights in place of the store's accentColor. */
      accent: string;
      /** Wide banner shown at the top of the About section. */
      bannerImage: string;
      /** Which interactive 3D model the hero shows. */
      vehicle: ShowroomVehicle;
      /** Bodywork colour of the 3D model for each hero slide (cycled). */
      vehicleColors: string[];
    };

const THEMES: Record<string, StoreTheme> = {
  "redline-auto": {
    variant: "showroom",
    accent: "#d4bd8a",
    bannerImage: "/stores/twin-turbo-hero.jpg",
    vehicle: "car",
    vehicleColors: ["#b3261e", "#cfd3d6", "#1f4d46", "#2a2e31", "#8a7350", "#2c3e66"],
  },
  "throttle-moto": {
    variant: "showroom",
    accent: "#d4bd8a",
    bannerImage: "https://picsum.photos/seed/throttle-moto-ride/1600/600",
    vehicle: "motorcycle",
    vehicleColors: ["#cfd3d6", "#1f4d46", "#2a2e31", "#8a7350", "#5b6770", "#7a2a26"],
  },
};

export function getStoreTheme(storeSlug: string): StoreTheme {
  return THEMES[storeSlug] ?? { variant: "classic" };
}

/** Accent colour a store's pages should use, honouring its theme. */
export function storeAccent(storeSlug: string, fallback: string): string {
  const theme = getStoreTheme(storeSlug);
  return theme.variant === "showroom" ? theme.accent : fallback;
}
