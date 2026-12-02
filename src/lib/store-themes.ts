/**
 * Per-store storefront designs. Stores not listed here use the default
 * ("classic") layout. Keyed by slug so no database change is needed.
 */
export type StoreTheme =
  | { variant: "classic" }
  | {
      variant: "showroom";
      /** Accent used for buttons and highlights in place of the store's accentColor. */
      accent: string;
      /** Wide banner shown at the top of the About section. */
      bannerImage: string;
    };

const THEMES: Record<string, StoreTheme> = {
  "throttle-moto": {
    variant: "showroom",
    accent: "#d4bd8a",
    bannerImage: "https://picsum.photos/seed/throttle-moto-ride/1600/600",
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
