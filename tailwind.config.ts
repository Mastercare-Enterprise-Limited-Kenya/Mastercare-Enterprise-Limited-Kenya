import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        forest: "#143d2b",
        leaf: "#2f855a",
        lime: "#c6e36b",
        cream: "#f7f8f2"
      },
      boxShadow: {
        soft: "0 18px 50px rgba(20, 61, 43, 0.10)"
      }
    }
  },
  plugins: []
};

export default config;
