/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#4A3AFF', // بنفش اصلی دکمه GO و کارت Walk
          light: '#EEECFF',    // پس‌زمینه بنفش کم‌رنگ
          dark: '#3125C7',
        },
        bgLight: '#F3F4F6',    // خاکستری روشن پس‌زمینه کل صفحه
        cardBg: '#FFFFFF',     // سفید برای کارت‌ها
      },
      borderRadius: {
        '3xl': '2rem',         // لبه‌های گرد و نرم کارت‌ها در تصویر
      }
    },
  },
  plugins: [],
}