/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      colors: {
        zentro: {
          primary: '#087F7B',
          accent: '#00A99D',
          deep: '#040C0D',
          dark: '#071415',
          'dark-surface': '#0E1D1E',
          'dark-high': '#17282A',
          light: '#F4F7F3',
          'light-alt': '#F4F6F3',
          ink: '#172524',
          muted: '#778581',
          outline: '#D6E6E4',
          success: '#006E2D',
          warning: '#904D00',
          error: '#BA1A1A',
          info: '#006398',
        },
      },
      fontFamily: {
        sans: ['Manrope', 'system-ui', 'sans-serif'],
        mono: ['Fira Code', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '8px',
        md: '12px',
        lg: '16px',
        xl: '24px',
      },
    },
  },
};
