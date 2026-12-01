import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        forest: "#14532D",
        "forest-dark": "#052E16",
        crop: "#166534",
        leaf: "#15803D",
        gold: "#D97706",
        "gold-dark": "#B45309",
        harvest: "#FACC15",
        "harvest-soft": "#FEF08A",
        cream: "#FAFDF7",
        ivory: "#FEFCE8",
        ink: "#17251B"
      },
      boxShadow: {
        soft: "0 18px 50px rgba(20, 83, 45, 0.10)",
        lift: "0 20px 42px rgba(20, 83, 45, 0.13)",
        gold: "0 8px 22px rgba(217, 119, 6, 0.18)"
      }
    }
  },
  plugins: []
};

export default config;
