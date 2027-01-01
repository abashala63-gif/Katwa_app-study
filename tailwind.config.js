/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        heading: ["Tajawal", "sans-serif"],
        body: ["IBM Plex Sans Arabic", "sans-serif"],
      },
      colors: {
        forest: {
          DEFAULT: "#1E5631",
          light: "#2D7A47",
          dark: "#143D22",
        },
        gold: {
          DEFAULT: "#C59B27",
          light: "#E5C158",
          dark: "#9A7616",
        },
        cream: {
          DEFAULT: "#FAF8F5",
          card: "#FFFFFF",
          muted: "#F2EFE9",
        },
      },
    },
  },
  plugins: [],
};
