/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        serif: ['"Newsreader"', 'Georgia', 'Cambria', '"Times New Roman"', 'serif'],
      },
      colors: {
        white: '#FAF8F3',
        canvas: '#F2EDE3',
        line: '#E2DBD0',
        ink: {
          DEFAULT: '#18211C',
          muted: '#4B5750',
          subtle: '#68746D',
        },
        // Heritage Chambers Green (inspired by premier Philippine law chambers)
        chambers: {
          50: '#F1F6F3',
          100: '#DCE9E1',
          200: '#B9D3C4',
          300: '#8AB39C',
          400: '#5B8F73',
          500: '#376E53',
          600: '#23553E',
          700: '#194431',
          800: '#133A29',
          900: '#0D2A1D',
          950: '#071A11',
        },
        primary: {
          50: '#F1F6F3',
          100: '#DCE9E1',
          200: '#B9D3C4',
          300: '#8AB39C',
          400: '#5B8F73',
          500: '#376E53',
          600: '#23553E',
          700: '#194431',
          800: '#133A29',
          900: '#0D2A1D',
        },
        // Burnished Antique Brass / Gold
        brass: {
          50: '#FCF8EE',
          100: '#F6EBD0',
          200: '#EBCE93',
          300: '#DDB569',
          400: '#C89B49',
          500: '#AE8034',
          600: '#926724',
          700: '#744F1A',
        },
        // Judicial Oxblood Crimson (for destructive/rejected/critical states)
        oxblood: {
          50: '#FDF3F3',
          100: '#FBE4E4',
          200: '#F3C5C5',
          600: '#9B2226',
          700: '#7F1D1D',
        },
      },
      boxShadow: {
        'xs': '0 1px 2px 0 rgba(19, 58, 41, 0.04)',
        'soft': '0 1px 3px 0 rgba(19, 58, 41, 0.06), 0 1px 2px -1px rgba(19, 58, 41, 0.04)',
        'card': '0 4px 16px -4px rgba(19, 58, 41, 0.08), 0 1px 3px 0 rgba(19, 58, 41, 0.04)',
        'card-hover': '0 10px 28px -8px rgba(19, 58, 41, 0.14), 0 2px 6px -2px rgba(19, 58, 41, 0.06)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'fade-in-up': 'fadeInUp 0.25s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.97)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },
    },
  },
  plugins: [],
};
