import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        sugam: {
          plum: "#000000",
          "plum-dark": "#171717",
          "plum-light": "#262626",
          orange: "#000000",
          "orange-hover": "#262626",
          "orange-light": "#F4F4F5",
          bg: "#F9F9FB",
          card: "#FFFFFF",
          text: "#0A0A0A",
          muted: "#71717A",
          border: "#E4E4E7",
          divider: "#F1F1F4",
          chrome: "#E2E8F0",
          silver: "#94A3B8",
        },
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;
