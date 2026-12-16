import { build } from "esbuild";
import { copyFile, readFile } from "node:fs/promises";

const license = await readFile("javascript/plurimath-ts/LICENSE", "utf8");

await build({
  stdin: {
    contents: [
      'export { default } from "./javascript/plurimath-ts/src/index.ts";',
      'export { toMathml } from "./javascript/plurimath-ts/src/formats/mathml/index.ts";',
      // The browser parsanol engine must be awaited once before any
      // PargRuntime is constructed (parsanol/dist/browser.js gates on
      // initialize()); the demos call this before converting.
      'export { initialize } from "./javascript/plurimath-ts/node_modules/parsanol/dist/browser.js";',
    ].join("\n"),
    resolveDir: process.cwd(),
    sourcefile: "website-converter.js",
  },
  outfile: "public/javascript/plurimath.js",
  bundle: true,
  platform: "browser",
  format: "esm",
  target: "es2022",
  minify: true,
  banner: { js: `/*!\n${license}\n*/` },
  logLevel: "info",
});

// The bundled parsanol glue loads its wasm as `new URL("parsanol_bg.wasm",
// import.meta.url)` — next to plurimath.js. esbuild leaves that URL alone and
// copies nothing, so the site served a 404 and the demo could not start.
await copyFile(
  "javascript/plurimath-ts/node_modules/parsanol/vendor/parsanol-web/parsanol_bg.wasm",
  "public/javascript/parsanol_bg.wasm",
);
