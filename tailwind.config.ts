import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#7C5CFC",
        ink: "#1F2237",
        muted: "#8A8CA6",
        ai: "#14B8A6",
      },
    },
  },
  plugins: [],
};
export default config;
