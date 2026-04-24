/** @type {import('tailwindcss').Config} */
export default {
  // Le dice a Tailwind en qué archivos buscar las clases
  // para incluir solo las que se usan (archivo más liviano)
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      // Colores personalizados de ProntoWork
      colors: {
        primary: {
          50:  '#f0fdf4',
          100: '#dcfce7',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
        }
      },
      // Tamaño mínimo de fuente 14pt como dice el SRS
      fontSize: {
        base: ['16px', '24px'],
      }
    },
  },
  plugins: [],
}