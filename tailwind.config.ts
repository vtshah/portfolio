import type { Config } from "tailwindcss";

const config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
    "*.{js,ts,jsx,tsx,mdx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        pixel: ["var(--font-pixel)", "monospace"],
        retro: ["var(--font-retro)", "monospace"],
      },
      boxShadow: {
        pixel: "4px 4px 0 0 hsl(var(--retro-shadow))",
        "pixel-lg": "6px 6px 0 0 hsl(var(--retro-shadow))",
      },
      colors: {
        retro: {
          bg: "hsl(var(--retro-bg))",
          panel: "hsl(var(--retro-panel))",
          ink: "hsl(var(--retro-ink))",
          line: "hsl(var(--retro-line))",
          accent: "hsl(var(--retro-accent))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Removed violet colors as we've switched to blue
        blue: {
          100: "#dbeafe",
          200: "#bfdbfe",
          400: "#60a5fa", // Added blue-400 to replace violet-400
          500: "#3b82f6", // Added blue-500 to replace violet-500
          600: "#2563eb",
          800: "#1e40af",
        },
        red: {
          100: "#fee2e2",
          200: "#fecaca",
          800: "#991b1b",
        },
        green: {
          100: "#dcfce7",
          200: "#bbf7d0",
          800: "#166534",
        },
        purple: {
          100: "#f3e8ff",
          200: "#e9d5ff",
          800: "#6b21a8",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        blink: "blink 1s infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;

export default config;
