
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: "#3975E8",
          purple: "#7957D5",
          green: "#168A68",
          dark: "#10251F",
        },
      },
    },
  },
  plugins: [],
};
