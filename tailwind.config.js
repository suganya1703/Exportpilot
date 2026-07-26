/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50:  '#f0f2ff',
          100: '#e0e5ff',
          200: '#c2cbff',
          300: '#94a3ff',
          400: '#6070f8',
          500: '#3d4eee',
          600: '#2d3de3',
          700: '#1e2db8',
          800: '#1a2595',
          900: '#131b6e',
          950: '#0d1250',
        },
        saffron: {
          50:  '#fff8ed',
          100: '#ffefd4',
          200: '#ffdba8',
          300: '#ffc070',
          400: '#ff9d35',
          500: '#ff7d0e',
          600: '#f06008',
          700: '#c74708',
          800: '#9e3810',
          900: '#7f3010',
          950: '#451507',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 15px -3px rgba(0,0,0,0.07), 0 10px 20px -2px rgba(0,0,0,0.04)',
        'card-hover': '0 10px 40px -10px rgba(0,0,0,0.15)',
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
}
