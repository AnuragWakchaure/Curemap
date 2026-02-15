/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  // ADD THIS LINE:
  darkMode: 'class', 
  theme: {
    extend: {
      colors: {
        // assuming you have your cure colors defined here
        cure: {
            50: '#eff6ff',
            500: '#3b82f6',
            600: '#2563eb',
        }
      }
    },
  },
  plugins: [],
}