/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./features/**/*.{js,ts,jsx,tsx,mdx}",
    "./visualizations/**/*.{js,ts,jsx,tsx,mdx}",
    "./maps/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "var(--canvas)",
        surface: "var(--surface)",
        "surface-elevated": "var(--surface-elevated)",
        border: "var(--border)",
        "text-primary": "var(--text-primary)",
        "text-secondary": "var(--text-secondary)",
        "text-muted": "var(--text-muted)",
        accent: {
          DEFAULT: "var(--primary-accent)",
          hover: "#47C2B6",
        },
        deviation: {
          positive: "#F6A84B",
          negative: "#478FE8",
          exceptional: "#F05C62",
        },
        severity: {
          normal: "#657487",
          elevated: "#E5A93C",
          moderate: "#F6A84B",
          high: "#F05C62",
          exceptional: "#D32F2F",
        },
        cluster: {
          highHigh: "#F05C62",
          lowLow: "#478FE8",
          highLow: "#F6A84B",
          lowHigh: "#A074C4",
          notSignificant: "#263241",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
    },
  },
  plugins: [],
};
