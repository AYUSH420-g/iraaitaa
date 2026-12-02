/**
 * Centralized design tokens matching globals.css and Tailwind theme variables.
 */
export const themeConfig = {
  colors: {
    bgPrimary: "#FAF9F6",
    bgSecondary: "#F0EBE3",
    gold: "#B89556",
    goldText: "#84652C",
    ink: "#1C1C1C",
    textSecondary: "#666666",
    white: "#FFFFFF",
    borderSubtle: "#E5DFD5",
    borderStrong: "#D2C8B8",
    error: "#9B2C2C",
    success: "#2F6B48",
  },
  typography: {
    headingFont: "Playfair Display",
    bodyFont: "Inter",
  },
  layout: {
    maxWidth: "1440px",
    containerPaddingX: "clamp(1rem, 3vw, 3rem)",
  },
};
