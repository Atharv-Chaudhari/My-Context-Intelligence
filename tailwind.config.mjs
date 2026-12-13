/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}"],
  theme: { extend: {
    fontFamily: { sans: ["Inter", "ui-sans-serif", "system-ui"] },
    colors: { ink: "#080d18", panel: "#101a2b", line: "#23324a", glow: "#7dd3fc" },
    boxShadow: { glow: "0 0 50px rgba(56,189,248,.13)" }
  }},
  plugins: []
};