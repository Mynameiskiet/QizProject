/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'primary': '#38b6ff',
        'primary-hover': '#009cff',
        'primary-light': '#e3f2fd',
      }
    },
  },
  plugins: [],
}
