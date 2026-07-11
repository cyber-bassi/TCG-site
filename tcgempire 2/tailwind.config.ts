import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    container: { center: true, padding: "1rem", screens: { "2xl": "1280px" } },
    extend: {
      fontFamily: {
        sans: ["Verdana", "Inter", "system-ui", "-apple-system", "sans-serif"],
      },
      colors: {
        navy: {
          50: "#f0f5fa", 100: "#dce8f3", 200: "#bdd2e6", 300: "#92b4d3",
          400: "#5f8fbc", 500: "#3d72a4", 600: "#2d5a89", 700: "#264a70",
          800: "#233f5e", 900: "#12233a", 950: "#0b1626",
        },
        gold: { 400: "#e3c565", 500: "#c9a227", 600: "#a8861c" },
        emerald2: { 500: "#10b981", 600: "#059669" },
      },
      borderRadius: { xl: "0.875rem" },
    },
  },
  plugins: [],
};
export default config;
