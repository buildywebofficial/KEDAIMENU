/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        charcoal: {
          DEFAULT: '#09090B',
          light: '#111114',
          dark: '#050507',
        },
        pastel: {
          primary: '#E59A54',
          secondary: '#F4C08A',
          accent: '#34D399',
        },
      },
    },
  },
  plugins: [],
};
