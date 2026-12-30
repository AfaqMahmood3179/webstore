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
          obsidian: '#0B0B0D',
          surface: '#121215',
          charcoal: '#18181C',
          leather: '#8C5E35',
          saddle: '#A87544',
          gold: '#CC9E4A',
          amber: '#DFB66A',
          ivory: '#F7EBE0',
          cream: '#F3ECE2',
          stone: '#C7BCB0',
          // Semantic aliases preserved for existing components
          tan: '#CC9E4A',
          cognac: '#CC9E4A',
          sand: '#C7BCB0',
          espresso: '#0B0B0D',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
      },
      keyframes: {
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'rack-sway': {
          '0%, 100%': { transform: 'rotateZ(-0.5deg)' },
          '50%': { transform: 'rotateZ(0.5deg)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%': { opacity: '0.7', transform: 'scale(1.04)' },
        },
      },
      animation: {
        'float-slow': 'float-slow 5.5s ease-in-out infinite',
        'rack-sway': 'rack-sway 6s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
