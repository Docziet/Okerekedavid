/**
 * Centralised Personal Brand Design Tokens — David Okereke ("DO")
 * Extracted directly from the approved David Okereke Neon Brand Showcase identity.
 */
export const BRAND_TOKENS = {
  identity: {
    name: "David Okereke",
    displayName: "Okereke David Chidozie",
    monogram: "DO",
    phrase: "BUILD • INNOVATE • INSPIRE",
    phraseParts: ["BUILD", "INNOVATE", "INSPIRE"] as const,
    statement: "Turning Ideas into Impact",
    pillars: [
      "Software Engineering",
      "Applied AI",
      "Product Development",
      "Education & Mentorship",
      "Community Impact",
    ] as const,
  },
  colors: {
    // Primary & Secondary Brand Colours (from reference swatch palette)
    electricBlue: "#0088FF",
    cobaltBlue: "#1D4ED8",
    skyCyan: "#38BDF8",
    electricViolet: "#7C3AED",
    softViolet: "#8B5CF6",
    iceBlueWordmark: "#A5C4FF",
    iceBlueLightText: "#1D4ED8",

    // Light & Dark Theme Foundations
    obsidianBg: "#050914",
    deepNavySurface: "#0B1222",
    charcoalSwatch: "#1E2430",
    lightCanvas: "#F4F6FB",
    lightSurface: "#FFFFFF",
    lightMutedSurface: "#EAEFF7",

    // Text Hierarchy
    inkDarkPrimary: "#F8FAFC",
    inkDarkSecondary: "#94A3B8",
    inkLightPrimary: "#0B1120",
    inkLightSecondary: "#475569",

    // Monochrome Extremes
    pureWhite: "#FFFFFF",
    pureBlack: "#0B1120",

    // Borders & Dividers
    borderDark: "rgba(148, 163, 184, 0.18)",
    borderLight: "rgba(15, 23, 42, 0.12)",
  },
  gradients: {
    monogramDark: "linear-gradient(115deg, #0094FF 0%, #2563EB 45%, #7C3AED 85%, #9333EA 100%)",
    monogramLight: "linear-gradient(115deg, #0284C7 0%, #1D4ED8 48%, #6D28D9 100%)",
    appIconBg: "linear-gradient(135deg, #060B1E 0%, #0F2768 48%, #5B21B6 100%)",
    accentUnderline: "linear-gradient(90deg, #0088FF 0%, #38BDF8 45%, #7C3AED 100%)",
  },
  shadows: {
    subtleGlowBlue: "0 0 28px rgba(0, 136, 255, 0.22)",
    subtleGlowViolet: "0 0 32px rgba(124, 58, 237, 0.2)",
  },
  radii: {
    badge: "22%",
    card: "16px",
    control: "10px",
  },
  typography: {
    displayFont: '"Bricolage Grotesque", system-ui, sans-serif',
    sansFont: '"Plus Jakarta Sans", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", ui-monospace, monospace',
    weights: {
      regular: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
  },
  spacing: {
    headerLogoHeightPx: 30,
    footerLogoHeightPx: 40,
    containerMaxPx: 1240,
  },
} as const;

export type BrandLogoVariant =
  | "primary"
  | "monogram"
  | "wordmark"
  | "compact"
  | "stacked";

export type BrandLogoTone = "dark" | "light" | "black" | "white";
