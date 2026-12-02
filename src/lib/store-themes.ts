/**
 * Per-store storefront designs. Stores not listed here use the default
 * ("classic") layout. Keyed by slug so no database change is needed.
 */
export type ShowroomVehicle = "motorcycle" | "car";

export type StoreTheme =
  | { variant: "classic" }
  | {
      variant: "showroom";
      /** Accent used for buttons, highlights and 3D trim in place of the store's accentColor. */
      accent: string;
      /** Text colour that stays readable on top of `accent`. */
      onAccent: string;
      /** Wide banner shown at the top of the About section. */
      bannerImage: string;
      /** Photo beside the About text, captioned "{store} showroom". */
      aboutImage: string;
      /** Which interactive 3D model the hero shows. */
      vehicle: ShowroomVehicle;
      /** Bodywork colour of the 3D model for each hero slide (cycled). */
      vehicleColors: string[];
    };

const THEMES: Record<string, StoreTheme> = {
  "redline-auto": {
    variant: "showroom",
    accent: "#dc2626", // Twin Turbo brand red
    onAccent: "#ffffff",
    bannerImage: "/stores/twin-turbo-hero.jpg",
    aboutImage: "https://images.unsplash.com/photo-1781944586399-29a83c0458cd?auto=format&fit=crop&w=900&h=506&q=80",
    vehicle: "car",
    // Lighter/neutral bodies first so the red trim stands out.
    vehicleColors: ["#cfd3d6", "#1b1d1f", "#f1f1ef", "#b3261e", "#2a2e31", "#5b6770"],
  },
  "throttle-moto": {
    variant: "showroom",
    accent: "#d4bd8a",
    onAccent: "#0c1615",
    bannerImage: "https://images.unsplash.com/photo-1690540293162-bfb097e68a34?auto=format&fit=crop&crop=focalpoint&fp-x=0.3&fp-y=0.6&fp-z=1.5&w=1800&h=400&q=80",
    aboutImage: "https://images.unsplash.com/photo-1771402382481-de35db6c4159?auto=format&fit=crop&w=900&h=506&q=80",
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
