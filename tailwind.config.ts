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
          950: "#101820",
          900: "#16222c",
          800: "#1f2f3a",
          700: "#30434f",
          600: "#4a5f6b",
          500: "#687d88",
          400: "#8b98a2",
          300: "#b6c0c6",
        },
        paper: {
          50: "#fffdf9",
          100: "#fbf7f0",
          200: "#f4ecdf",
          300: "#eadcc9",
        },
        coral: {
          400: "#ff8a78",
          500: "#f56854",
          600: "#dc4e3b",
        },
        sage: {
          100: "#e8f0e9",
          300: "#b9ceb9",
          500: "#7b9b80",
          700: "#4b6b54",
        },
        gold: {
          100: "#fbf2d8",
          300: "#edcf87",
          500: "#c89b3c",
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
