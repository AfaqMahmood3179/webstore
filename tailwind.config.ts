import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          porcelain: '#F8FAFC',
          mist: '#F1F5F9',
          ink: '#0F172A',
          steel: '#475569',
          cobalt: '#1D4ED8',
          electric: '#3B82F6',
          ice: '#DBEAFE',
          sky: '#60A5FA',
          // Semantic aliases mapped to the architectural White + Blue palette
          obsidian: '#0F172A',
          surface: '#F1F5F9',
          cream: '#F8FAFC',
          sand: '#E2E8F0',
          tan: '#1D4ED8',
          cognac: '#1D4ED8',
          amber: '#3B82F6',
          espresso: '#0F172A',
          charcoal: '#1E293B',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
      },
      keyframes: {
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.45', transform: 'scale(1)' },
          '50%': { opacity: '0.75', transform: 'scale(1.06)' },
        },
      },
      animation: {
        'float-slow': 'float-slow 5.5s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
