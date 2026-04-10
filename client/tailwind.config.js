/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#0F1923',
          card: '#1A2634',
          hover: '#243447',
        },
        text: {
          primary: '#E8EAED',
          secondary: '#8B95A1',
        },
        accent: {
          cyan: '#00D1FF',
          argentina: '#75AADB',
          gold: '#FFD700',
          live: '#FF4444',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        base: '15px',
      },
    },
  },
  plugins: [],
};
