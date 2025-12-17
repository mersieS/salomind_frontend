/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        saloBlue: '#e3edff',
        saloMint: '#d7f6ea',
        saloGray: '#f4f6fb',
        saloInk: '#0b1e3d',
      },
      fontFamily: {
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        calmWave: {
          '0%, 100%': { transform: 'translate(-50%, 0) scale(1)' },
          '50%': { transform: 'translate(-50%, 10px) scale(1.05)' },
        },
        breathPulse: {
          '0%, 100%': { opacity: '0.2', transform: 'scale(0.95)' },
          '50%': { opacity: '0.6', transform: 'scale(1)' },
        },
      },
      animation: {
        calmWave: 'calmWave 14s ease-in-out infinite',
        breathPulse: 'breathPulse 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
