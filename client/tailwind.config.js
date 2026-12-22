/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          600: '#b91c1c',
          700: '#991b1b',
          800: '#7f1d1d',
          900: '#5c1414',
        },
        cream: {
          50: '#faf6f0',
          100: '#f3ece1',
          200: '#e7dccb',
        },
        ink: {
          950: '#0d0b0a',
          900: '#161312',
          800: '#231f1d',
          700: '#3a3330',
          500: '#6e645f',
        },
      },
      boxShadow: {
        card: '0 8px 24px -10px rgba(22, 19, 18, 0.12)',
        soft: '0 14px 40px -18px rgba(153, 27, 27, 0.25)',
      },
    },
  },
  plugins: [],
};