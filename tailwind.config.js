/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "background": "#1D1D1D",
        "surface": "#1D1D1D",
        "surface-dim": "#1D1D1D",
        "surface-container-lowest": "#1D1D1D",
        "surface-container-low": "#2B2B2B",
        "surface-container": "#2B2B2B",
        "surface-variant": "#2B2B2B",
        "surface-container-high": "#333333",
        "surface-container-highest": "#3A3A3A",
        "surface-bright": "#3D3D3D",
        "primary": "#25D162",
        "on-primary": "#1D1D1D",
        "primary-container": "#25D162",
        "on-primary-container": "#1D1D1D",
        "surface-tint": "#25D162",
        "secondary": "#25D162",
        "on-secondary": "#1D1D1D",
        "secondary-container": "#25D162",
        "on-secondary-container": "#1D1D1D",
        "tertiary": "#25D162",
        "on-tertiary": "#1D1D1D",
        "tertiary-container": "#25D162",
        "on-tertiary-container": "#1D1D1D",
        "inverse-primary": "#18863F",
        "on-background": "#FFFFFF",
        "on-surface": "#FFFFFF",
        "on-surface-variant": "#C0C0C0",
        "outline": "#A3A3A3",
        "outline-variant": "#3F3F3F",
        "inverse-surface": "#FFFFFF",
        "inverse-on-surface": "#1D1D1D",
        "error": "#FFB4AB",
        "on-error": "#1D1D1D",
        "error-container": "#93000A",
        "on-error-container": "#FFFFFF"
      },
      borderRadius: {
        "DEFAULT": "0.375rem",
        "lg": "0.5rem",
        "xl": "0.75rem",
        "2xl": "1rem",
        "full": "9999px"
      },
      scale: {
        "102": "1.02"
      },
      spacing: {
        "unit": "4px",
        "stack-lg": "32px",
        "stack-md": "16px",
        "gutter": "16px",
        "container-padding": "24px",
        "stack-sm": "8px"
      },
      fontFamily: {
        "headline-lg-mobile": ["Geist", "Inter", "sans-serif"],
        "label-mono": ["JetBrains Mono", "monospace"],
        "headline-lg": ["Geist", "Inter", "sans-serif"],
        "body-md": ["Inter", "sans-serif"],
        "display-lg": ["Geist", "Inter", "sans-serif"],
        "body-sm": ["Inter", "sans-serif"]
      }
    },
  },
  plugins: [],
}
