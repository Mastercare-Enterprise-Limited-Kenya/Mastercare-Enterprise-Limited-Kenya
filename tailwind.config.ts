import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        forest: "#123b3a",
        leaf: "#168477",
        lime: "#d5ef75",
        cream: "#f6f7f2",
        aqua: "#bcebe0",
        ink: "#172f35"
      },
      boxShadow: {
        soft: "0 18px 50px rgba(18, 59, 58, 0.10)",
        lift: "0 20px 42px rgba(18, 59, 58, 0.13)"
      }
    }
  },
  plugins: []
};

export default config;
