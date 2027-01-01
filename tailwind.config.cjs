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
        primary: "#010302",
        secondary: "#858F81",
        tertiary: "#0B110E",
        "warm-grey": "#B8C1B4",
        "off-white": "#F5F7F3",
        "near-black": "#060A08",
        "black-100": "#060A08",
        "black-200": "#010302",
        "white-100": "#F5F7F3",
        canvas: "#010302",
        surface: "#060A08",
        "surface-2": "#0B110E",
        line: "#1A241E",
        accent: "#C7FC63",
        "accent-hover": "#D5FD85",
        "accent-soft": "#A3DB42",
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
