import type { Config } from "tailwindcss";

/**
 * Design tokens for CineSearch. Loaded from app/globals.css via `@config`,
 * so every token below is available as a regular Tailwind utility
 * (e.g. `bg-surface`, `text-muted`, `border-border`, `text-rating`).
 */
const config: Config = {
  theme: {
    extend: {
      colors: {
        background: "#141414",
        surface: {
          DEFAULT: "#1F1F1F",
          elevated: "#2A2A2A",
          hover: "#333333",
        },
        primary: {
          DEFAULT: "#E50914",
          hover: "#F6121D",
          active: "#B20710",
          // Brand red for small text on dark surfaces (WCAG AA ≥ 4.5:1 on #141414).
          text: "#FF4D57",
        },
        foreground: "#FFFFFF",
        muted: "#B3B3B3",
        subtle: "#8C8C8C",
        rating: "#FFD700",
        border: "#333333",
        success: "#46D369",
      },
      fontFamily: {
        sans: [
          "var(--font-inter)",
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "sans-serif",
        ],
      },
      screens: {
        // 1440px "large desktop". Must use rem like the default breakpoints so
        // Tailwind can sort it after `xl` (mixed units break variant ordering).
        "2xl": "90rem",
      },
      borderRadius: {
        input: "6px",
      },
      boxShadow: {
        card: "0 8px 24px rgba(0, 0, 0, 0.45)",
        modal: "0 24px 64px rgba(0, 0, 0, 0.6)",
      },
      keyframes: {
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        "loading-bar": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(300%)" },
        },
      },
      animation: {
        shimmer: "shimmer 1.6s infinite",
        "loading-bar": "loading-bar 1.1s ease-in-out infinite",
      },
    },
  },
};

export default config;
