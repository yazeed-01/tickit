/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Editorial palette: warm cream paper, ink black, emerald accent
        paper: {
          DEFAULT: '#FAFAF7',
          50: '#FBFBF8',
          100: '#F5F4EF',
          200: '#ECEBE3',
        },
        ink: {
          DEFAULT: '#0A0A0A',
          900: '#0A0A0A',
          800: '#1C1C1A',
          700: '#3B3B38',
          600: '#525250',
          500: '#737370',
          400: '#A3A3A0',
          300: '#D4D4D0',
        },
        line: '#E8E7E0',
        // Primary accent — refined emerald
        accent: {
          DEFAULT: '#0F9D6E',
          50: '#ECFDF5',
          100: '#D1FAE5',
          400: '#34D399',
          500: '#10B981',
          600: '#0F9D6E',
          700: '#0B7A57',
          800: '#075F44',
        },
        // Warm secondary for highlight badges
        warm: {
          500: '#F97316',
          600: '#EA580C',
        },
        // Keep brand alias to avoid breaking existing usages — maps to accent
        brand: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          500: '#10B981',
          600: '#0F9D6E',
          700: '#0B7A57',
          800: '#075F44',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Instrument Serif"', 'ui-serif', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'Menlo', 'monospace'],
      },
      fontSize: {
        // Editorial display sizes
        'display-xl': ['clamp(2.75rem, 6vw, 5.25rem)', { lineHeight: '1.02', letterSpacing: '-0.03em' }],
        'display-lg': ['clamp(2.25rem, 4.5vw, 4rem)', { lineHeight: '1.04', letterSpacing: '-0.025em' }],
        'display-md': ['clamp(1.875rem, 3vw, 2.75rem)', { lineHeight: '1.08', letterSpacing: '-0.02em' }],
        'eyebrow': ['0.75rem', { lineHeight: '1.4', letterSpacing: '0.16em' }],
      },
      borderRadius: {
        DEFAULT: '0.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(10,10,10,0.04), 0 8px 24px -8px rgba(10,10,10,0.08)',
        lift: '0 2px 4px rgba(10,10,10,0.04), 0 20px 40px -16px rgba(10,10,10,0.18)',
        ring: '0 0 0 1px rgba(10,10,10,0.06)',
      },
      backgroundImage: {
        'grain': "url(\"data:image/svg+xml;utf8,<svg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.05 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
      },
    },
  },
  plugins: [],
};
