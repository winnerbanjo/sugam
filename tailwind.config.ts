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
          plum: "#401735",
          "plum-dark": "#311129",
          "plum-light": "#5A234B",
          orange: "#FF7139",
          "orange-hover": "#E65A22",
          "orange-light": "#FFF2EC",
          bg: "#FAF8F5",
          card: "#FFFFFF",
          text: "#211C20",
          muted: "#6B656B",
          border: "#EADFD7",
          divider: "#F0EAE3",
        },
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;
