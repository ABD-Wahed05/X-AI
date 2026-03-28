/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        white: 'var(--text-primary)',
        slate: {
          300: 'var(--text-muted-darker)',
          400: 'var(--text-muted)',
          500: 'var(--text-muted-darker)',
        },
        navy: {
          900: 'var(--navy-900)',
          800: 'var(--navy-800)',
          700: 'var(--navy-700)',
          600: 'var(--navy-600)',
        },
        indigo: {
          DEFAULT: '#6366f1',
          light: '#818cf8',
          dark: '#4f46e5',
        },
        emerald: { DEFAULT: '#10b981' },
        amber: { DEFAULT: '#f59e0b' },
        danger: { DEFAULT: '#ef4444' },
      },
      fontFamily: { sans: ['Inter', 'sans-serif'] },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'hero-glow': 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(99,102,241,0.3), transparent)',
      },
    },
  },
  plugins: [],
}
