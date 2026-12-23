// Copies the MathJax v3 combined component (tex-mml-chtml.js) and the
// woff-v2 fonts it requests at runtime into public/mathjax/es5, so the demos
// load MathJax from this site instead of a CDN. The rest of the npm package
// (TeX extensions, other output/input bundles) is not requested by the demos.
import { copyFile, cp, mkdir, rm } from "node:fs/promises";

const SRC = "node_modules/mathjax/es5";
const DEST = "public/mathjax/es5";

await rm("public/mathjax", { recursive: true, force: true });
await mkdir(`${DEST}/output/chtml/fonts`, { recursive: true });
await copyFile(`${SRC}/tex-mml-chtml.js`, `${DEST}/tex-mml-chtml.js`);
await cp(`${SRC}/output/chtml/fonts/woff-v2`, `${DEST}/output/chtml/fonts/woff-v2`, {
  recursive: true,
});
