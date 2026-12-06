/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: require('./src/theme/colors'),
      fontFamily: require('./src/theme/fonts'),
      // Type scale from docs/design/README.md §3. Line heights are 1.4x, rounded to whole pixels.
      fontSize: {
        title: '28px',
        section: '20px',
        body: '17px',
        secondary: '15px',
        caption: '13px',
      },
      lineHeight: {
        title: '39px',
        section: '28px',
        body: '24px',
        secondary: '21px',
        caption: '18px',
      },
    },
  },
  plugins: [],
};
