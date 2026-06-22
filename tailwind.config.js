/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        base: '#0A0E14',
        panel: '#121822',
        panelhover: '#161D29',
        hairline: '#1F2937',
        signal: {
          DEFAULT: '#4FD1C5',
          dim: '#3AA89E',
        },
        amber: {
          DEFAULT: '#F0A93C',
        },
        coral: {
          DEFAULT: '#F2545B',
        },
        muted: '#8B98AA',
        ink: '#E6EBF2',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 24px rgba(79, 209, 197, 0.15)',
        glowAmber: '0 0 24px rgba(240, 169, 60, 0.15)',
        glowCoral: '0 0 24px rgba(242, 84, 91, 0.15)',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        slideUp: {
          '0%': { opacity: 0, transform: 'translateY(8px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
