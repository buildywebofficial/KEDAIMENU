/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        charcoal: {
          DEFAULT: '#121212',
          light: '#1e1e1e',
          dark: '#0a0a0a'
        },
        pastel: {
          primary: '#AEC6CF',
          secondary: '#FFD1DC',
          accent: '#77DD77'
        }
      }
    },
  },
  plugins: [],
}