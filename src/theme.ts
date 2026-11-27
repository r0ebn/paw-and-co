/**
 * Paw & Co. — the brand, written once.
 *
 * One `defineTheme()` serves all four roots: the appointment email, the
 * pet profile page, the printable health record and the Patient of the
 * Month card. Deep sage and soft sage with a warm coral accent on
 * cream; Nunito for display type, Inter for body.
 *
 * The hex palette lives in `palette` so the drawn Svg corgi uses exactly
 * the same colors as the theme tokens.
 */
import { defineTheme } from "@hyper-elements/react";

export const palette = {
  sage: "#33523F",
  sageDeep: "#26402F",
  sageMid: "#5B7A63",
  sageSoft: "#DCE8D8",
  sageMist: "#EEF4EC",
  coral: "#E07856",
  coralDeep: "#C85A3C",
  coralSoft: "#FBE9E1",
  cream: "#FBF7EE",
  paper: "#F6F1E6",
  card: "#FFFFFF",
  ink: "#26332A",
  muted: "#6E7B70",
  border: "#D9DFD2",
  white: "#FFFFFF",
  fur: "#C97A3D",
  furLight: "#E8A869",
  furCream: "#FFF6E8",
  pink: "#F2A7A0",
  nose: "#33302E",
} as const;

export const fontStacks = {
  display: "Nunito, 'Trebuchet MS', 'Segoe UI', sans-serif",
  body: "Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif",
} as const;

/**
 * Web fonts for the HTML roots (email, page, print HTML), served from the
 * Fontsource CDN. The PDF and the card do not fetch these; `src/fonts.ts`
 * hands them the same families as local WOFF files from the @fontsource
 * packages.
 */
const fs = (family: string, weight: number) =>
  `https://cdn.jsdelivr.net/fontsource/fonts/${family}@latest/latin-${weight}-normal.woff2`;

export const webFonts = [
  { family: "Nunito", src: fs("nunito", 400), format: "woff2" as const, weight: 400 },
  { family: "Nunito", src: fs("nunito", 700), format: "woff2" as const, weight: 700 },
  { family: "Nunito", src: fs("nunito", 800), format: "woff2" as const, weight: 800 },
  { family: "Nunito", src: fs("nunito", 900), format: "woff2" as const, weight: 900 },
  { family: "Inter", src: fs("inter", 400), format: "woff2" as const, weight: 400 },
  { family: "Inter", src: fs("inter", 500), format: "woff2" as const, weight: 500 },
  { family: "Inter", src: fs("inter", 600), format: "woff2" as const, weight: 600 },
  { family: "Inter", src: fs("inter", 700), format: "woff2" as const, weight: 700 },
];

export const pawTheme = defineTheme({
  colors: {
    background: palette.paper,
    foreground: palette.ink,
    primary: palette.sage,
    primaryForeground: palette.cream,
    muted: palette.muted,
    border: palette.border,
    accent: palette.coral,
    accentForeground: palette.white,
    sage: palette.sage,
    sageDeep: palette.sageDeep,
    sageSoft: palette.sageSoft,
    sageMist: palette.sageMist,
    coral: palette.coral,
    cream: palette.cream,
    card: palette.card,
  },
  fonts: {
    body: fontStacks.body,
    heading: fontStacks.display,
  },
  fontSizes: { body: 16 },
  lineHeights: { body: 1.6 },
  radii: { card: 14, pill: 999 },
  elements: {
    Heading: {
      by: {
        level: {
          1: { fontSize: 38, lineHeight: 1.12, fontWeight: 800, letterSpacing: -0.4, mobile: { fontSize: 29 } },
          2: { fontSize: 25, lineHeight: 1.22, fontWeight: 800, letterSpacing: -0.2, mobile: { fontSize: 21 } },
          3: { fontSize: 18, lineHeight: 1.3, fontWeight: 700 },
        },
      },
    },
    Button: {
      backgroundColor: "{colors.primary}",
      color: "{colors.primaryForeground}",
      fontSize: 16,
      fontWeight: 700,
      padding: [14, 28],
      borderRadius: 999,
      hover: { backgroundColor: "{colors.sageDeep}" },
      variants: {
        coral: {
          backgroundColor: "{colors.accent}",
          color: "{colors.accentForeground}",
          hover: { backgroundColor: palette.coralDeep },
        },
        light: {
          backgroundColor: "{colors.cream}",
          color: "{colors.sage}",
          hover: { backgroundColor: "{colors.sageSoft}" },
        },
      },
    },
    Link: {
      color: "{colors.primary}",
      fontWeight: 600,
    },
  },
  styles: {
    card: {
      backgroundColor: "{colors.card}",
      border: { width: 1, style: "solid", color: "{colors.border}" },
      borderRadius: 14,
      padding: 28,
      gap: 16,
    },
    sageCard: {
      backgroundColor: "{colors.sage}",
      color: palette.cream,
      borderRadius: 14,
      padding: 28,
      gap: 16,
    },
    eyebrow: {
      fontFamily: "{fonts.heading}",
      fontSize: 11,
      fontWeight: 800,
      letterSpacing: 2.2,
      textTransform: "uppercase",
      lineHeight: 1.4,
    },
    metaLabel: {
      fontFamily: "{fonts.heading}",
      fontSize: 10,
      fontWeight: 800,
      letterSpacing: 1.6,
      textTransform: "uppercase",
      lineHeight: 1.4,
      color: "{colors.muted}",
    },
    pill: {
      backgroundColor: "{colors.accent}",
      color: "{colors.accentForeground}",
      fontFamily: "{fonts.heading}",
      fontSize: 13,
      fontWeight: 800,
      letterSpacing: 1,
      padding: [8, 16],
      borderRadius: 999,
    },
  },
  formats: {
    email: {
      elements: {
        Heading: {
          by: {
            level: {
              1: { fontSize: 34, mobile: { fontSize: 27 } },
              2: { fontSize: 23, mobile: { fontSize: 20 } },
            },
          },
        },
      },
    },
  },
});

/** Type every token name in templates. */
declare module "@hyper-elements/react" {
  interface Register {
    theme: typeof pawTheme;
  }
}
