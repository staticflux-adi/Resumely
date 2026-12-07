/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Public Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'ui-serif', 'Georgia', 'serif'],
      },
      colors: {
        // Primary — emerald/teal. 600+ keeps AA contrast with white text.
        brand: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981',
          600: '#047857',
          700: '#065f46',
          800: '#064e3b',
          900: '#022c22',
          950: '#011a14',
        },
        // Accent — warm orange / coral / amber, used sparingly for highlights.
        accent: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316',
          600: '#c2410c',
        },
        coral: { 400: '#ff8a7a', 500: '#f4685b', 600: '#d9483c' },
        success: {
          50: '#f0fdf4',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          950: '#052e16',
        },
      },
      boxShadow: {
        soft: '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 14px -6px rgba(15, 23, 42, 0.08)',
        card: '0 10px 30px -12px rgba(15, 23, 42, 0.16)',
        float: '0 30px 70px -28px rgba(15, 23, 42, 0.32), 0 8px 20px -10px rgba(15, 23, 42, 0.12)',
        glass: '0 8px 32px -8px rgba(15, 23, 42, 0.12)',
        glow: '0 8px 24px -10px rgba(4, 120, 87, 0.35)',
      },
      keyframes: {
        drift: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) rotate(0deg)' },
          '50%': { transform: 'translate3d(0, -14px, 0) rotate(3deg)' },
        },
        driftReverse: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) rotate(0deg)' },
          '50%': { transform: 'translate3d(0, 12px, 0) rotate(-4deg)' },
        },
      },
      animation: {
        drift: 'drift 9s ease-in-out infinite',
        'drift-slow': 'drift 14s ease-in-out infinite',
        'drift-reverse': 'driftReverse 11s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
