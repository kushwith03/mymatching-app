/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        trust: {
          green: "#064E3B",
          blue: "#334155",
          amber: "#D97706",
          red: "#B91C1C",
        },
        background: "#F9FAFB",
        foreground: "#111827",
      },
    },
  },
  plugins: [],
}
