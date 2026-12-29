/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Helvetica', '"Helvetica Neue"', 'Arial', 'sans-serif'],
      },
      colors: {
        brand: {
          DEFAULT: '#B53D4D',
          dark: '#942F3D',
          soft: '#FBF1F2',
          border: '#E9C6CB',
        },
        clinical: {
          DEFAULT: '#136A63',
          dark: '#0E524C',
          soft: '#EDF6F5',
          border: '#BDDAD7',
        },
        ink: {
          DEFAULT: '#14191F',
          muted: '#525C68',
          subtle: '#6E7781',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          paper: '#F6F4EF',
          line: '#E2E5E9',
        },
      },
    },
  },
  plugins: [],
};
