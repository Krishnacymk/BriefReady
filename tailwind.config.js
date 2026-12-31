/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Source Serif 4"', 'Georgia', 'serif'],
        sans: ['"Radio Canada Big"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        surface: '#F6F8FB',
        divider: '#DBE0EC',
        muted: '#6C6C6C',
        electric: '#FFF546',
        olive: '#66640F',
        confirmed: '#10B981',
        unclear: '#F59E0B',
        missing: '#EF4444',
      },
    },
  },
  plugins: [],
};
