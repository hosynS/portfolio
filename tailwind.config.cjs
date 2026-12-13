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
        primary: "#090909",
        secondary: "#A3A3A3",
        tertiary: "#141414",
        "warm-grey": "#C7C1BE",
        "off-white": "#F1F1F1",
        "near-black": "#111111",
        "black-100": "#111111",
        "black-200": "#090909",
        "white-100": "#F1F1F1",
      },
      boxShadow: {
        card: "0px 25px 60px -15px rgba(0, 0, 0, 0.45)",
      },
      screens: {
        xs: "450px",
      },
    },
  },
  plugins: [],
};
