/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['Outfit', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: {
          950: '#0b1120',
          900: '#111827',
          800: '#1f2937',
          700: '#374151',
          500: '#6b7280',
        },
        accent: {
          400: '#7dd3a8',
          500: '#34d399',
          600: '#10b981',
          700: '#059669',
        },
      },
      boxShadow: {
        panel: '0 18px 45px -22px rgba(15, 23, 42, 0.45)',
        board: '0 26px 60px -28px rgba(15, 23, 42, 0.7)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'pop-in': {
          from: { opacity: '0', transform: 'scale(0.94)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '0.9' },
          '50%': { opacity: '0.35' },
        },
      },
      animation: {
        'fade-in': 'fade-in 240ms ease-out both',
        'pop-in': 'pop-in 220ms cubic-bezier(0.2, 0.9, 0.3, 1.2) both',
        'pulse-soft': 'pulse-soft 1.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
