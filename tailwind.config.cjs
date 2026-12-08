module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          terracotta: "#9E5338",
          "terracotta-hover": "#8B472F",
          accent: "#B05D3B",
          charcoal: "#231B18",
          muted: "#6E6661",
          micro: "#7C7671",
          mint: "#5DAA9E",
        },
      },
      fontFamily: {
        serif: ['"Newsreader"', "serif"],
        sans: ['"Plus Jakarta Sans"', "sans-serif"],
      },
    },
  },
  plugins: [
    require("@tailwindcss/forms"),
    require("@tailwindcss/container-queries"),
  ],
};
