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
          950: "#24121C",
          900: "#321A27",
          800: "#442434",
          700: "#5B3548",
          600: "#765264",
          500: "#916D7E",
          400: "#B0929F",
          300: "#CBB4BE",
        },
        paper: {
          50: "#FFFFFF",
          100: "#F8F1E7",
          200: "#F1E5D7",
          300: "#D9CBB9",
        },
        coral: {
          400: "#E8B9C5",
          500: "#C43D68",
          600: "#A92C55",
        },
        sage: {
          100: "#E7ECE4",
          300: "#B7C2B0",
          500: "#71816A",
          700: "#52604C",
        },
        sand: {
          100: "#F1E5D7",
          300: "#D9CBB9",
          500: "#BFAE9B",
        },
        gold: {
          100: "#F7EDD8",
          300: "#E5CFA8",
          500: "#B89463",
        },
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "Georgia", "Times New Roman", "serif"],
        sans: [
          "var(--font-manrope)",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 1px 0 rgba(36,18,28,.04), 0 22px 50px -34px rgba(36,18,28,.32)",
        lift: "0 28px 65px -30px rgba(36,18,28,.42)",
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
