import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        gold: {
          DEFAULT: '#B8860B',
          light: '#D4A017',
          dark: '#9A7009',
          50: '#FDF8EC',
          100: '#FBF3E0',
          200: '#F3E2B5',
          300: '#E8CB7A',
          400: '#D4A017',
          500: '#B8860B',
          600: '#9A7009',
          700: '#7A5807',
        },
        navy: {
          DEFAULT: '#1E3A6E',
          light: '#2B4F8F',
          dark: '#152A52',
          50: '#EEF2F9',
          100: '#D6DFEF',
        },
        ink: {
          DEFAULT: '#1F2937',
          muted: '#6B7280',
        },
        page: '#FFFDF8',
        cream: '#FBF3E0',
      },
      fontFamily: {
        sans: ['var(--font-poppins)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #B8860B 0%, #C9970F 55%, #D4A017 100%)',
      },
      boxShadow: {
        card: '0 10px 30px -12px rgba(30, 58, 110, 0.18), 0 4px 12px -6px rgba(31, 41, 55, 0.08)',
        soft: '0 6px 20px -10px rgba(31, 41, 55, 0.18)',
        sheet: '0 -12px 40px -10px rgba(15, 23, 42, 0.35)',
        gold: '0 10px 20px -10px rgba(184, 134, 11, 0.65)',
        phone: '0 50px 100px -30px rgba(15, 23, 42, 0.45), 0 30px 60px -40px rgba(15, 23, 42, 0.5)',
      },
      height: {
        btn: '56px',
      },
      keyframes: {
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.4s infinite',
      },
    },
  },
  plugins: [],
};

export default config;
