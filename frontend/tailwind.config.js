/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ppa: {
          navy: '#0B2C6B',
          cyan: '#009FE3',
          cyanHover: '#0284C7',
          blue: '#0B2C6B',
          light: '#F8F9FA',
          dark: '#0B2C6B',
        }
      }
    },
  },
  plugins: [],
}

