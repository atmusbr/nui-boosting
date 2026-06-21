/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  // `.static` é classe-fantasma do bundle original (word-match do extractor sobre
  // alguma string "static" na fonte). Não é usada em lugar nenhum — reproduzir fiel.
  safelist: ["static"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Manrope",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
          '"Apple Color Emoji"',
          '"Segoe UI Emoji"',
          '"Segoe UI Symbol"',
          '"Noto Color Emoji"',
        ],
      },
      // Cores de tema como string `rgb(var(--x))` SEM <alpha-value>: o parseColor
      // do Tailwind não lê o var(), então a utility base sai limpa
      // (`rgb(var(--main))`), igual ao bundle original. Modificadores (`bg-from/40`)
      // ainda funcionam via parse "loose".
      colors: {
        main: "rgb(var(--main))",
        mainText: "rgb(var(--mainText))",
        mainHover: "rgb(var(--mainHover))",
        from: "rgb(var(--from))",
        to: "rgb(var(--to))",
      },
      backgroundImage: {
        // 3 camadas idênticas/sobrepostas vindas do original (reproduzir fiel).
        default:
          "linear-gradient(to right, rgb(var(--from) / var(--tw-bg-opacity, 0.9)), rgb(var(--to) / 0) 60%), linear-gradient(to right, rgb(var(--from) / var(--tw-bg-opacity, 0.9)), rgb(var(--to) / 0) 60%), linear-gradient(to right, rgb(var(--from) / 0.25), rgb(var(--to) / 0) 60%)",
        "shadow-circle":
          "radial-gradient(circle, rgb(var(--main)), rgb(var(--main) / 0) 75%)",
        "shadow-circle-grayscale":
          "radial-gradient(circle, rgb(200 200 200), rgb(200 200 200 / 0) 75%)",
      },
      keyframes: {
        dash: {
          "0%": { strokeDasharray: "1, 200", strokeDashoffset: "0" },
          "50%": { strokeDasharray: "89, 200", strokeDashoffset: "-35" },
          "100%": { strokeDasharray: "89, 200", strokeDashoffset: "-124" },
        },
        rotate: {
          "100%": { transform: "rotate(360deg)" },
        },
      },
      animation: {
        dash: "dash 1.75s ease-in-out infinite",
        rotate: "rotate 1.5s linear infinite",
      },
    },
  },
  plugins: [],
};
