// Recipe p/ aproximar a saída do bundle ORIGINAL (webpack + cssnano):
//   tailwind -> autoprefixer -> css-declaration-sorter (alfabético) -> cssnano
// colormin ON converte brancos p/ hsla() e cinzas p/ hex/hsla, como no original
// (ex.: bg-shadow-circle-grayscale = #c8c8c8 / hsla(0,0%,78%,0)).
import tailwindcss from "tailwindcss";
import autoprefixer from "autoprefixer";
import cssDeclarationSorter from "css-declaration-sorter";
import cssnano from "cssnano";

export default {
  plugins: [
    tailwindcss(),
    autoprefixer(),
    cssDeclarationSorter({ order: "alphabetical" }),
    cssnano({ preset: ["default", { minifyGradients: false }] }),
  ],
};
