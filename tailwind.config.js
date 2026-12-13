/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "rgb(var(--color-primary-50-rgb, 230 244 252) / <alpha-value>)",
          100: "rgb(var(--color-primary-100-rgb, 179 222 245) / <alpha-value>)",
          200: "rgb(var(--color-primary-200-rgb, 128 200 238) / <alpha-value>)",
          300: "rgb(var(--color-primary-300-rgb, 77 178 231) / <alpha-value>)",
          400: "rgb(var(--color-primary-400-rgb, 26 156 224) / <alpha-value>)",
          500: "rgb(var(--color-primary-500-rgb, 0 148 218) / <alpha-value>)",
          600: "rgb(var(--color-primary-600-rgb, 0 122 181) / <alpha-value>)",
          700: "rgb(var(--color-primary-700-rgb, 0 97 153) / <alpha-value>)",
          800: "rgb(var(--color-primary-800-rgb, 0 74 117) / <alpha-value>)",
          900: "rgb(var(--color-primary-900-rgb, 0 51 82) / <alpha-value>)",
          DEFAULT: "rgb(var(--color-primary-rgb, 0 148 218) / <alpha-value>)",
        },
        accent: {
          50: "rgb(var(--color-accent-50-rgb, 255 240 230) / <alpha-value>)",
          100: "rgb(var(--color-accent-100-rgb, 255 212 179) / <alpha-value>)",
          200: "rgb(var(--color-accent-200-rgb, 255 184 128) / <alpha-value>)",
          300: "rgb(var(--color-accent-300-rgb, 255 156 77) / <alpha-value>)",
          400: "rgb(var(--color-accent-400-rgb, 255 128 26) / <alpha-value>)",
          500: "rgb(var(--color-accent-500-rgb, 242 101 34) / <alpha-value>)",
          600: "rgb(var(--color-accent-600-rgb, 217 85 26) / <alpha-value>)",
          700: "rgb(var(--color-accent-700-rgb, 191 70 19) / <alpha-value>)",
          800: "rgb(var(--color-accent-800-rgb, 166 55 13) / <alpha-value>)",
          900: "rgb(var(--color-accent-900-rgb, 140 41 6) / <alpha-value>)",
          DEFAULT: "rgb(var(--color-accent-rgb, 242 101 34) / <alpha-value>)",
        },
        success: {
          DEFAULT: "#00A859",
          light: "#E6F7EF",
        },
        navy: {
          DEFAULT: "rgb(var(--color-secondary-rgb, 27 45 75) / <alpha-value>)",
          light: "rgb(var(--color-secondary-light-rgb, 42 64 104) / <alpha-value>)",
          dark: "rgb(var(--color-secondary-dark-rgb, 15 26 46) / <alpha-value>)",
        },
      },
      fontFamily: {
        sans: ["var(--homepage-font-family, Poppins)", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--homepage-font-family, Poppins)", "ui-sans-serif", "system-ui", "sans-serif"],
        body: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl: "var(--homepage-radius-xl, 0.75rem)",
        "2xl": "var(--homepage-radius, 1rem)",
      },
      boxShadow: {
        glow: "0 24px 80px rgba(0, 148, 218, 0.12)",
        card: "0 2px 16px rgba(15, 23, 42, 0.08)",
        "card-hover": "0 8px 32px rgba(0, 148, 218, 0.15)",
        elevated: "0 4px 24px rgba(15, 23, 42, 0.12)",
        header: "0 2px 12px rgba(0, 0, 0, 0.08)",
      },
      animation: {
        float: "float 7s ease-in-out infinite",
        "fade-up": "fadeUp .7s ease both",
        "fade-in": "fadeIn .5s ease both",
        "pulse-soft": "pulseSoft 3s ease-in-out infinite",
        shimmer: "shimmer 2.2s linear infinite",
        "slide-in-right": "slideInRight .4s ease both",
        "slide-in-left": "slideInLeft .4s ease both",
        "slide-down": "slideDown .3s ease both",
        "scale-up": "scaleUp .3s ease both",
        marquee: "marquee 30s linear infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-16px)" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(18px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: ".65", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.04)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
        slideInRight: {
          "0%": { opacity: "0", transform: "translateX(24px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        slideInLeft: {
          "0%": { opacity: "0", transform: "translateX(-24px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        slideDown: {
          "0%": { opacity: "0", transform: "translateY(-8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        scaleUp: {
          "0%": { opacity: "0", transform: "scale(0.95)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
    },
  },
  plugins: [],
};
