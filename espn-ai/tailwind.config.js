/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        espn: {
          red: '#CC0000',
          darkRed: '#990000',
          black: '#121212',
          surface: '#1E1E1E',
          card: '#18181b',
          border: '#27272a',
          gold: '#FFB800',
          neon: '#00E599',
          blue: '#0066FF'
        }
      },
      fontFamily: {
        sports: ['"Impact"', '"Arial Black"', 'sans-serif'],
        condensed: ['"Oswald"', '"Arial Narrow"', 'sans-serif']
      }
    },
  },
  plugins: [],
}

