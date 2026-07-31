/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fef9c3',
          100: '#fef08a',
          200: '#fde047',
          300: '#facc15',
          400: '#eab308',
          500: '#ca8a04',
          600: '#a16207', // Màu Vàng Đất chủ đạo
          700: '#854d0e',
          800: '#713f12',
          900: '#3f2c09',
        }
      }
    },
  },
  plugins: [
    require('@tailwindcss/typography'), // Bổ sung dòng này
  ],
}