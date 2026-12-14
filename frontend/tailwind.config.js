/** @type {import('tailwindcss').Config} */

// Semantic colors are driven by CSS variables (see src/index.css) so that a single
// class such as `bg-surface` or `text-ink-muted` works in both light and dark mode.
const withAlpha = (variable) => `rgb(var(${variable}) / <alpha-value>)`;

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "Inter", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
      colors: {
        // Calming lavender brand scale
        brand: {
          50: "#f5f3ff",
          100: "#ece8fd",
          200: "#dcd4fb",
          300: "#c1b3f7",
          400: "#a08cf0",
          500: "#8268e6",
          600: "#6d50d8",
          700: "#5b40bb",
          800: "#4b3699",
          900: "#3e2f7b",
        },
        // Muted blue accent
        mist: {
          50: "#f0f6fe",
          100: "#dfebfc",
          200: "#c3dafa",
          300: "#98c0f5",
          400: "#6aa0ee",
          500: "#4a83e4",
          600: "#3767d3",
          700: "#2f54b4",
        },
        canvas: withAlpha("--c-canvas"),
        surface: {
          DEFAULT: withAlpha("--c-surface"),
          muted: withAlpha("--c-surface-muted"),
          sunken: withAlpha("--c-surface-sunken"),
        },
        line: {
          DEFAULT: withAlpha("--c-line"),
          strong: withAlpha("--c-line-strong"),
        },
        ink: {
          DEFAULT: withAlpha("--c-ink"),
          muted: withAlpha("--c-ink-muted"),
          subtle: withAlpha("--c-ink-subtle"),
        },
      },
      boxShadow: {
        soft: "0 1px 2px rgb(var(--c-shadow) / 0.04), 0 1px 3px rgb(var(--c-shadow) / 0.06)",
        card: "0 1px 2px rgb(var(--c-shadow) / 0.04), 0 4px 16px -4px rgb(var(--c-shadow) / 0.08)",
        lift: "0 2px 4px rgb(var(--c-shadow) / 0.04), 0 12px 32px -8px rgb(var(--c-shadow) / 0.16)",
        focus: "0 0 0 3px rgb(130 104 230 / 0.25)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0", transform: "translateY(4px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "typing-dot": {
          "0%, 60%, 100%": { opacity: "0.3", transform: "translateY(0)" },
          "30%": { opacity: "1", transform: "translateY(-3px)" },
        },
        "slide-in-left": {
          from: { transform: "translateX(-100%)" },
          to: { transform: "translateX(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.25s ease-out both",
        "typing-dot": "typing-dot 1.2s ease-in-out infinite",
        "slide-in-left": "slide-in-left 0.2s ease-out both",
      },
    },
  },
  plugins: [],
};
