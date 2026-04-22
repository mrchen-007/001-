/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0a0a0f',
        foreground: '#ffffff',
        primary: {
          DEFAULT: '#06b6d4',
          foreground: '#0a0a0f'
        },
        muted: {
          DEFAULT: 'rgba(255,255,255,0.1)',
          foreground: 'rgba(255,255,255,0.6)'
        },
        card: {
          DEFAULT: '#111118',
          foreground: '#ffffff'
        }
      }
    },
  },
  plugins: [],
}
