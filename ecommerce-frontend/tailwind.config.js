/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkBg: '#0a0b10',
        cardBg: 'rgba(255, 255, 255, 0.03)',
        borderCol: 'rgba(255, 255, 255, 0.08)',
        accentColor: '#6366f1',
        accentHover: '#4f46e5',
      },
      fontFamily: {
        outfit: ['Outfit', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
