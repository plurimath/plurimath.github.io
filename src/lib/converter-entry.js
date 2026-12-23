// The site's split browser-converter entry, bundled by
// scripts/build-converter.mjs into public/javascript/converter-entry-<hash>.js.
// Every notation module is a dynamic import, so esbuild emits one chunk per
// notation and a conversion loads only the notations it touches. The
// documented /javascript/plurimath.js module stays the synchronous
// compatibility class (src/lib/converter-compat.js).

// The browser parsanol engine must be awaited once before any PargRuntime is
// constructed (parsanol/dist/browser.js gates on initialize()); the demos
// call this before converting.
export { initialize } from "../../javascript/plurimath-ts/node_modules/parsanol/dist/browser.js";

function loadFormat(format) {
  switch (format) {
    case "asciimath":
      return import("../../javascript/plurimath-ts/src/formats/asciimath/index.ts");
    case "latex":
      return import("../../javascript/plurimath-ts/src/formats/latex/index.ts");
    case "mathml":
      return import("../../javascript/plurimath-ts/src/formats/mathml/index.ts");
    case "omml":
      return import("../../javascript/plurimath-ts/src/formats/omml/index.ts");
    case "unicodemath":
      return import("../../javascript/plurimath-ts/src/formats/unicodemath/index.ts");
    case "html":
      return import("../../javascript/plurimath-ts/src/formats/html/index.ts");
    case "unitsml":
      return import("../../javascript/plurimath-ts/src/unitsml/input.ts");
    default:
      return Promise.reject(new Error(`Unknown notation: ${format}`));
  }
}

// The demo's constructor format names, keyed to the notation module.
const INPUT_FORMATS = {
  asciimath: "asciimath",
  latex: "latex",
  unicode: "unicodemath",
  mathml: "mathml",
  omml: "omml",
  html: "html",
  unitsml: "unitsml",
};

/** Parses `input` in the demo's input-format spelling (`unicode` for UnicodeMath). */
export async function parseFormula(input, format) {
  const notation = INPUT_FORMATS[format];
  if (notation === undefined) throw new Error(`Unknown input notation: ${format}`);
  const mod = await loadFormat(notation);
  switch (notation) {
    case "asciimath":
      return mod.parseAsciimath(input);
    case "latex":
      return mod.parseLatex(input);
    case "unicodemath":
      return mod.parseUnicodemath(input);
    case "mathml":
      return mod.parseMathml(input);
    case "omml":
      return mod.parseOmml(input);
    case "html":
      return mod.parseHtml(input);
    case "unitsml":
      return mod.parseUnitsml(input);
  }
}

/**
 * Renders a parsed tree to the demo's output-format spelling
 * (`Asciimath`, `Latex`, `Unicodemath`, `Mathml`, `Omml`, `Html`); `intent`
 * applies to MathML only, as the compatibility class does.
 */
export async function renderFormula(tree, format, intent = false) {
  switch (format) {
    case "Asciimath": {
      const mod = await loadFormat("asciimath");
      return mod.toAsciimath(tree);
    }
    case "Latex": {
      const mod = await loadFormat("latex");
      return mod.toLatex(tree);
    }
    case "Unicodemath": {
      const mod = await loadFormat("unicodemath");
      return mod.toUnicodemath(tree);
    }
    case "Mathml": {
      const mod = await loadFormat("mathml");
      return intent ? mod.toMathml(tree, { intent: true }) : mod.toMathml(tree);
    }
    case "Omml": {
      const mod = await loadFormat("omml");
      return mod.toOmml(tree);
    }
    case "Html": {
      const mod = await loadFormat("html");
      return mod.toHtml(tree);
    }
    default:
      throw new Error(`Unknown output notation: ${format}`);
  }
}

/** The preview MathML: `displayStyle` sets `displaystyle="false"` (inline). */
export async function renderMathml(tree, { intent = false, displayStyle } = {}) {
  const mod = await loadFormat("mathml");
  if (displayStyle === undefined) {
    return intent ? mod.toMathml(tree, { intent: true }) : mod.toMathml(tree);
  }
  const options = intent ? { intent: true, displayStyle } : { displayStyle };
  return mod.toMathml(tree, options);
}

/**
 * The "Rendering Tree" dump (`Formula#to_display`), loaded on demand: its
 * chunk pulls every renderer, so it only loads when the tree is shown.
 */
export async function treeDump(tree, format) {
  const { buildTreeDump } = await import("../../javascript/plurimath-ts/src/compat/to-display.ts");
  return buildTreeDump(tree, format);
}
