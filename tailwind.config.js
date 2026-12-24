/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts}"],
  theme: {
    extend: {
      colors: {
        page: "var(--bg-primary)",
        surface: "var(--bg-surface)",
        elevated: "var(--bg-elevated)",
        ink: "var(--text-primary)",
        secondary: "var(--text-secondary)",
        muted: "var(--text-muted)",
        brand: "var(--accent-primary)",
        "brand-hover": "var(--accent-hover)",
        line: "var(--border-subtle)",
        "line-strong": "var(--border-strong)",
      },
    },
  },
  plugins: [],
};
