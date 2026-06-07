/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: { 50: '#eff6ff', 500: '#3b82f6', 700: '#1d4ed8', 800: '#1e40af' },
        sidebar: { DEFAULT: '#0f172a', hover: '#1e293b' },
      },
    },
  },
  plugins: [],
};
