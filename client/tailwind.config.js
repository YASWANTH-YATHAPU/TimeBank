/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#031D44', // Deep navy
          dark: '#021024',
          light: '#274472',
        },
        accent: {
          DEFAULT: '#00B4D8', // Vibrant teal
          light: '#90e0ef',
        },
        highlight: {
          DEFAULT: '#FFD166', // Soft yellow
        },
        background: {
          DEFAULT: '#f8fafc', // Very light gray
          dark: '#1a1a2e', // Deep dark
        },
        surface: {
          DEFAULT: '#fff',
          dark: '#22223b',
        },
        violet: {
          DEFAULT: '#7209B7',
          light: '#f3d9fa',
        },
        gray: {
          900: '#18181b',
          800: '#27272a',
          700: '#3f3f46',
          600: '#52525b',
          400: '#a1a1aa',
          200: '#e4e4e7',
          100: '#f4f4f5',
        },
      },
    },
  },
  plugins: [],
}

