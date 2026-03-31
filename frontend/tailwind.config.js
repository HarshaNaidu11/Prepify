module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eef7f5',
          100: '#d8ebe6',
          200: '#b6d8d0',
          300: '#8dc0b5',
          400: '#609f92',
          500: '#467f75',
          600: '#38675f',
          700: '#30534d',
          800: '#2a4540',
          900: '#263a36',
        },
        secondary: {
          50: '#fbf7f0',
          100: '#f3eadb',
          200: '#e8d8be',
          300: '#daba92',
          400: '#c89a66',
          500: '#b67c47',
          600: '#98623a',
          700: '#794d31',
          800: '#65412d',
          900: '#563929',
        },
      },
      fontFamily: {
        sans: ['Instrument Sans', 'system-ui', 'sans-serif'],
        display: ['Cormorant Garamond', 'Georgia', 'serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
