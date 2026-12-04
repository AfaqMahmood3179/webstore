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
          cream: '#FAF7F2',
          sand: '#EFE9DF',
          tan: '#C8A986',
          cognac: '#9A5B2F',
          espresso: '#2C1E16',
          charcoal: '#1B1918',
        },
      },
    },
  },
  plugins: [],
};

export default config;
