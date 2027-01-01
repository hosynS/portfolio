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
        primary: "#1B274A",
        secondary: "#A8977B",
        tertiary: "#0F172E",
        "warm-grey": "#C9B89A",
        "off-white": "#E7D7BA",
        "near-black": "#141E3B",
        "black-100": "#141E3B",
        "black-200": "#0F172E",
        "white-100": "#E7D7BA",
        canvas: "#1B274A",
        surface: "#141E3B",
        "surface-2": "#0F172E",
        line: "#2F4173",
        accent: "#F38C2B",
        "accent-hover": "#FFA34D",
        "accent-soft": "#D97619",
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
