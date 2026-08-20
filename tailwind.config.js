/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          dark: '#0F0503',
          bg: '#1A0905',
          card: '#2A0D0A',
          surface: '#36110D',
          light: '#4C050C',
        },
        slate: {
          card: '#280B09',
          hover: '#3A120E',
          border: 'rgba(148, 177, 200, 0.25)',
        },
        steel: {
          500: '#94B1C8',
          600: '#4C050C',
          700: '#380408',
          glow: 'rgba(148, 177, 200, 0.35)',
        },
        icy: {
          DEFAULT: '#94B1C8',
          glow: '#C5DBEC',
          accent: '#D4E4F2',
          muted: '#6F8EA7',
        },
        silver: {
          light: '#F8F6F0',
          DEFAULT: '#E3DFCE',
          text: '#D8D3C0',
          muted: '#A8A193',
          border: 'rgba(227, 223, 206, 0.18)',
        },
        wine: {
          DEFAULT: '#4C050C',
          dark: '#1A0905',
          light: '#6E0D17',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'icy-glow': '0 0 20px rgba(148, 177, 200, 0.3)',
        'steel-glow': '0 0 20px rgba(76, 5, 12, 0.5)',
        'wine-glow': '0 0 20px rgba(76, 5, 12, 0.6)',
        'metallic': '0 4px 20px rgba(0, 0, 0, 0.6), inset 0 1px 1px rgba(227, 223, 206, 0.15)',
      }
    },
  },
  plugins: [],
}
