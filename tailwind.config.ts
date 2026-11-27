import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#2b141d",
          900: "#3b1b27",
          800: "#4d2633",
          700: "#623744",
          600: "#7b505b",
          500: "#956d76",
          400: "#b18a94",
          300: "#d0b4ba",
        },
        paper: {
          50: "#fffaf0",
          100: "#f5e9d0",
          200: "#eadbc0",
          300: "#dcc8a7",
        },
        coral: {
          400: "#da6c81",
          500: "#bf2b54",
          600: "#9e1f43",
        },
        sage: {
          100: "#ecebdc",
          300: "#c5c6ad",
          500: "#8e9078",
          700: "#5e654e",
        },
        gold: {
          100: "#f7edd8",
          300: "#e4c58b",
          500: "#c89545",
        },
      },
      fontFamily: {
        display: ["Georgia", "Times New Roman", "serif"],
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 1px 0 rgba(16,24,32,.04), 0 20px 50px -30px rgba(16,24,32,.3)",
        lift: "0 28px 60px -28px rgba(16,24,32,.45)",
      },
      keyframes: {
        rise: {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: ".55" },
        },
      },
      animation: {
        rise: "rise .55s cubic-bezier(.2,.8,.2,1) both",
        pulseSoft: "pulseSoft 1.8s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
