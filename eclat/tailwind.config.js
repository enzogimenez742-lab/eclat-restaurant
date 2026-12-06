/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        carbon: {
          50: '#f5f4f2',
          100: '#e4e2de',
          200: '#c4c0b8',
          300: '#9d978c',
          400: '#776f63',
          500: '#5a5349',
          600: '#433e37',
          700: '#2e2b26',
          800: '#1f1d1a',
          900: '#161513',
          950: '#0e0d0c',
        },
        ivory: {
          50: '#fdfcf8',
          100: '#f6f1e7',
          200: '#ece4d2',
          300: '#dfd2b6',
        },
        gold: {
          300: '#e3cc8f',
          400: '#d4b872',
          500: '#c9a961',
          600: '#a88a47',
          700: '#866d36',
        },
        ember: {
          400: '#c77b4f',
          500: '#a9603a',
          600: '#8a4b2d',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        depth: '0 30px 60px -20px rgba(14, 13, 12, 0.45), 0 12px 24px -12px rgba(14, 13, 12, 0.3)',
        glow: '0 0 0 1px rgba(201, 169, 97, 0.35), 0 10px 40px -10px rgba(201, 169, 97, 0.35)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { opacity: '0', transform: 'translateX(24px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
        kenburns: {
          '0%': { transform: 'scale(1.08)' },
          '100%': { transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.9s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fadeIn 0.6s ease-out both',
        'slide-in': 'slideIn 0.4s cubic-bezier(0.22, 1, 0.36, 1) both',
        shimmer: 'shimmer 1.6s linear infinite',
        kenburns: 'kenburns 14s ease-out both',
      },
    },
  },
  plugins: [],
};
