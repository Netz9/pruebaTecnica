/** @type {import('tailwindcss').Config} */
module.exports = {
  // Escanea todo el HTML/TS para purgar clases no usadas (bundle pequeño).
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        // --- DESIGN SYSTEM: paleta CÁLIDA "atardecer" ---
        // Primary "coral": cálido, acogedor, energético sin ser estridente.
        coral: {
          50: '#fff5f1',
          100: '#ffe6db',
          200: '#ffc9b3',
          300: '#ffa483',
          400: '#ff7a52',
          500: '#f95d34',
          600: '#e8431b',
          700: '#c13314',
          800: '#9c2c16',
          900: '#7e2917',
        },
        // Accent "amber": sol dorado, calidez. Resalta datos clave (temp máx).
        amber: {
          50: '#fffbeb',
          100: '#fef3c7',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        },
        // Neutros cálidos (stone): grises con un punto de marrón → más amables
        // que los grises fríos. Para texto, bordes y superficies neutras.
        stone: {
          50: '#fafaf9',
          100: '#f5f5f4',
          200: '#e7e5e4',
          300: '#d6d3d1',
          400: '#a8a29e',
          500: '#78716c',
          600: '#57534e',
          700: '#44403c',
          800: '#292524',
          900: '#1c1917',
        },
        // Crema de fondo: base cálida sobre la que flotan las tarjetas blancas.
        cream: '#fdf6ee',
      },
      fontFamily: {
        // Inter: legible para datos. Fraunces opcional para titulares con carácter.
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'serif'],
      },
      borderRadius: {
        card: '1.25rem', // radio generoso para una sensación amable
      },
      boxShadow: {
        // Sombra cálida (tinte coral) en lugar de gris neutro.
        card: '0 10px 40px -12px rgba(249, 93, 52, 0.28)',
        soft: '0 4px 20px -6px rgba(124, 41, 23, 0.15)',
      },
      backgroundImage: {
        // Degradado de atardecer para el fondo de la app.
        sunset: 'linear-gradient(160deg, #fff5f1 0%, #fde8d7 45%, #fcd9c0 100%)',
      },
    },
  },
  plugins: [],
};
