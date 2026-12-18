/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  mode: "jit",
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        display: ['"Playfair Display"', "Georgia", "serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      colors: {
        primary: "#0F1115",
        secondary: "#8A94A6",
        tertiary: "#1A212C",
        "warm-grey": "#B4BCCB",
        "off-white": "#E6EAF2",
        "near-black": "#151A23",
        "black-100": "#151A23",
        "black-200": "#0F1115",
        "white-100": "#E6EAF2",
        canvas: "#0F1115",
        surface: "#151A23",
        "surface-2": "#1A212C",
        line: "#242C3A",
        accent: "#2F6BFF",
        "accent-hover": "#2559DF",
        "accent-soft": "#5B8CFF",
      },
      boxShadow: {
        card: "0px 25px 60px -15px rgba(0, 0, 0, 0.5)",
      },
      screens: {
        xs: "450px",
      },
    },
  },
  plugins: [],
};
