import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui'] },
      colors: {
        ink: '#08090c',
        panel: '#111318',
        line: '#242831',
        violet: '#8b5cf6',
        cyan: '#22d3ee',
      },
    },
  },
  plugins: [],
};
export default config;
