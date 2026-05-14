/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./App.tsx",
    "./index.tsx",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./services/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['Fraunces', 'serif'],
        sans:    ['Inter', 'sans-serif'],
        mono:    ['JetBrains Mono', 'monospace'],
      },
      colors: {
        ink:       '#1a1a1a',
        parchment: '#F5F1E9',
        card:      '#FDFCF9',
        brand: {
          red:    '#d9381e',
          yellow: '#FFD700',
        }
      },
      boxShadow: {
        'neo':      '8px 8px 0 0 #1a1a1a',
        'neo-sm':   '4px 4px 0 0 #1a1a1a',
        'neo-lg':   '16px 16px 0 0 #1a1a1a',
        'neo-red':  '8px 8px 0 0 #d9381e',
        'neo-gold': '8px 8px 0 0 #FFD700',
      }
    }
  },
  plugins: [],
}

