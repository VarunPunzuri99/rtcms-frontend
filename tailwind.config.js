/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        sidebar: {
          DEFAULT: "#1e1f21",
          hover: "#2e2f31",
          active: "#424244",
          border: "#35363a",
        },
        surface: {
          DEFAULT: "#ffffff",
          muted: "#f9fafb",
          page: "#f6f7f9",
        },
        brand: {
          DEFAULT: "#4573d2",
          hover: "#3a63b8",
          light: "#eef2fc",
        },
      },
      width: {
        sidebar: "240px",
        "sidebar-collapsed": "52px",
      },
      height: {
        topbar: "48px",
      },
      boxShadow: {
        card: "0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.06)",
        "card-hover": "0 4px 12px 0 rgb(0 0 0 / 0.08)",
        modal: "0 20px 60px -12px rgb(0 0 0 / 0.25)",
      },
      animation: {
        "fade-in": "fadeIn 0.2s ease-out",
        "slide-in": "slideIn 0.25s ease-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideIn: {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
