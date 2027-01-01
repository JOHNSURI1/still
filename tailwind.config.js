/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Still Nature Palette
        forest: {
          DEFAULT: '#10271D',
          deep: '#0B1C14',
        },
        pine: {
          DEFAULT: '#244333',
          soft: '#2E5240',
        },
        sage: '#829B82',
        mist: '#DCE8D9',
        ivory: {
          DEFAULT: '#F5F2E9',
          muted: '#D6D2C5',
        },
        // Semantic aliases used by existing components
        app: '#10271D',
        panel: '#163024',
        card: '#244333',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-in-from-top-6': {
          from: { transform: 'translateY(-1.5rem)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' },
        },
        'zoom-in-95': {
          from: { transform: 'scale(0.95)' },
          to: { transform: 'scale(1)' },
        },
      },
      animation: {
        'in': 'fade-in 0.3s ease-out',
      },
    },
  },
  plugins: [],
}
