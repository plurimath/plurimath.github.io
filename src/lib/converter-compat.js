// The documented browser module (`/javascript/plurimath.js`, built from
// scripts/build-converter.mjs through the stable shim): the batteries-included
// Plurimath compatibility class, the MathML renderer and the parsanol
// initializer. The site's own demos use src/lib/converter-entry.js instead,
// which splits per notation.
export { default } from "../../javascript/plurimath-ts/src/index.ts";
export { toMathml } from "../../javascript/plurimath-ts/src/formats/mathml/index.ts";
export { initialize } from "../../javascript/plurimath-ts/node_modules/parsanol/dist/browser.js";
