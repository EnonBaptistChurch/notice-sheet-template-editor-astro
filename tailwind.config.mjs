/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50:  '#f0f5f0',
          100: '#d6e8d6',
          300: '#7ab07a',
          600: '#2c6b2c',
          800: '#1a421a',
        },
        parch: {
          50:  '#faf9f6',
          100: '#f2efe8',
          200: '#e8e3d8',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body:    ['"Crimson Pro"', 'Georgia', 'serif'],
        ui:      ['system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
