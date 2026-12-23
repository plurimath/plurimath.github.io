#!/usr/bin/env node
// build-function-examples.mjs — render each function page's notation examples
// to MathML with Plurimath's own TypeScript converter, and write
// `src/data/function-examples.json`.
//
// The function pages show the rendered math of a function alongside its
// source in every notation. The Markdown sources under src/content/functions
// carry the code examples but not a rendered preview for every notation, so
// this script converts each example once and stores the MathML next to it.
// The page then renders it natively with `<math>`.
//
// Run after `npm run build:converter` (same converter as the live demo):
//   npm run build:function-examples
import fs from 'node:fs';
import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, 'src/content/functions');
const OUT_FILE = path.join(ROOT, 'src/data/function-examples.json');
const CONVERTER = path.join(ROOT, 'public/javascript/plurimath.js');

const LABELS = {
  asciimath: 'AsciiMath',
  latex: 'LaTeX',
  mathml: 'MathML',
  omml: 'OMML',
  unicodemath: 'UnicodeMath',
};
const CONVERTER_FORMAT = {
  asciimath: 'asciimath',
  latex: 'latex',
  unicodemath: 'unicode',
  omml: 'omml',
  mathml: 'mathml',
};

const OMML_NS = 'xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"';

function notationOf(block) {
  const heading = (block.heading || '').toLowerCase();
  if (heading.includes('asciimath')) return 'asciimath';
  if (heading.includes('latex')) return 'latex';
  if (heading.includes('unicodemath')) return 'unicodemath';
  if (heading.includes('mathml')) return 'mathml';
  if (heading.includes('omml')) return 'omml';
  if (/<math[\s>]/.test(block.code || '')) return 'mathml';
  return null;
}

/**
 * Parse a function Markdown file into its `##` sections, each with the code
 * blocks that follow its `###` notation headings. Notes and prose are ignored
 * here — the page still renders the full Markdown body separately.
 */
function parseSections(source) {
  const sections = [];
  let current = { blocks: [] };
  const lines = source.split('\n');
  let inFence = false;
  let fenceLang = '';
  let buffer = [];
  let inFrontmatter = false;

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (index === 0 && line === '---') {
      inFrontmatter = true;
      continue;
    }
    if (inFrontmatter) {
      if (line === '---') inFrontmatter = false;
      continue;
    }
    if (!inFence) {
      if (/^##\s+/.test(line)) {
        if (current.blocks.length > 0) sections.push(current);
        current = { blocks: [] };
        continue;
      }
      if (/^###\s+/.test(line)) {
        current.blocks.push({ heading: line.replace(/^###\s+/, '').trim(), lang: null, code: null });
        continue;
      }
      const fence = line.match(/^```(\w*)\s*$/);
      if (fence) {
        inFence = true;
        fenceLang = fence[1];
        buffer = [];
      }
      continue;
    }
    if (/^```\s*$/.test(line)) {
      const target = [...current.blocks].reverse().find((block) => block.code === null);
      const block = target ?? { heading: null, lang: null, code: null };
      if (!target) current.blocks.push(block);
      block.lang = fenceLang;
      block.code = buffer.join('\n');
      inFence = false;
    } else {
      buffer.push(line);
    }
  }
  if (current.blocks.length > 0) sections.push(current);
  return sections;
}

function withOmmlNamespace(code) {
  if (!/<m:oMath[\s>]/.test(code)) return code;
  if (/xmlns:m=/.test(code)) return code;
  return code.replace(
    /<(m:oMathPara|m:oMath)(\s|>)/,
    (match, tag, tail) => `<${tag} ${OMML_NS}${tail === '>' ? '>' : ''}`,
  );
}

async function loadConverter() {
  if (!fs.existsSync(CONVERTER)) {
    console.error(
      'build-function-examples: public/javascript/plurimath.js is missing.\n' +
        'Run `npm run build:converter` first.',
    );
    process.exit(2);
  }
  // The bundled wasm glue fetches `new URL("parsanol_bg.wasm", import.meta.url)`;
  // Node's fetch does not handle file: URLs, so serve the sibling file directly.
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const url =
      input instanceof URL
        ? input
        : new URL(typeof input === 'string' ? input : input.url);
    if (url.protocol === 'file:') {
      const bytes = await readFile(fileURLToPath(url));
      return new Response(bytes, { headers: { 'content-type': 'application/wasm' } });
    }
    return realFetch(input, init);
  };
  const mod = await import(pathToFileURL(CONVERTER).href);
  await mod.initialize();
  return mod.default;
}

const Plurimath = await loadConverter();

function isRenderable(mathml) {
  // Every element's text content (including numeric entities) must be non-empty;
  // functions like `rule` deliberately convert to an empty <mi></mi>.
  return /<math[\s>]/.test(mathml) && />[^<>]*\S[^<>]*</.test(mathml);
}

function convert(code, notation) {
  if (notation === 'mathml') return /<math[\s>]/.test(code) && isRenderable(code) ? code.trim() : null;
  const input = notation === 'omml' ? withOmmlNamespace(code) : code;
  try {
    const formula = new Plurimath(input, CONVERTER_FORMAT[notation]);
    const mathml = formula.toMathml();
    return isRenderable(mathml) ? mathml.trim() : null;
  } catch {
    return null;
  }
}

const files = fs
  .readdirSync(CONTENT_DIR)
  .filter((name) => name.endsWith('.md'))
  .sort();

const output = {};
let converted = 0;
let fallbacks = 0;
const failures = [];

for (const file of files) {
  const slug = file.replace(/\.md$/, '');
  const source = fs.readFileSync(path.join(CONTENT_DIR, file), 'utf8');
  const sections = parseSections(source);
  const first = sections[0] ?? { blocks: [] };

  const examples = [];
  const seen = new Set();
  for (const block of first.blocks) {
    if (block.code === null) continue;
    const notation = notationOf(block);
    if (!notation || seen.has(notation)) continue;
    seen.add(notation);
    examples.push({ notation, label: LABELS[notation], code: block.code.trim(), mathml: null });
  }

  // Pick the representative rendered math for the index card: the
  // author-written MathML when the page has it, otherwise the first notation
  // example that converts cleanly.
  let representative = null;
  let representativeNotation = null;
  const mathmlExample = examples.find((example) => example.notation === 'mathml');
  if (mathmlExample) {
    representative = convert(mathmlExample.code, 'mathml');
    if (representative) representativeNotation = 'mathml';
  }
  if (!representative) {
    for (const example of examples) {
      if (example.notation === 'mathml') continue;
      const rendered = convert(example.code, example.notation);
      if (rendered) {
        representative = rendered;
        representativeNotation = example.notation;
        break;
      }
    }
  }

  for (const example of examples) {
    if (example.notation === 'mathml') {
      example.mathml = representativeNotation === 'mathml' ? representative : convert(example.code, 'mathml');
    } else {
      example.mathml = convert(example.code, example.notation);
    }
    if (example.mathml) converted += 1;
    else if (representative) {
      // Conversion of this example is not supported by the TS engine — still
      // show the function's rendered math so the tab is never blank.
      example.mathml = representative;
      example.fallback = true;
      fallbacks += 1;
    } else {
      failures.push(`${slug}: ${example.notation}`);
    }
  }

  output[slug] = {
    source: representativeNotation ?? examples[0]?.notation ?? null,
    math: representative,
    examples,
  };
}

const rendered = `${JSON.stringify(output, null, 2)}\n`;
const check = process.argv.includes('--check');
if (check) {
  const current = fs.existsSync(OUT_FILE) ? fs.readFileSync(OUT_FILE, 'utf8') : '';
  if (current === rendered) {
    console.log('src/data/function-examples.json is current');
  } else {
    console.error(
      'src/data/function-examples.json is out of date; run npm run build:function-examples',
    );
    process.exitCode = 1;
  }
} else {
  fs.writeFileSync(OUT_FILE, rendered);
}
console.log(
  `function examples: ${files.length} functions, ${converted} examples rendered` +
    (fallbacks ? `, ${fallbacks} fallback` : '') +
    `, ${buffers_size(output)}`,
);
if (failures.length > 0) {
  console.warn('No rendered math for:', failures.join(', '));
}

function buffers_size(data) {
  const bytes = Buffer.byteLength(JSON.stringify(data), 'utf8');
  return bytes > 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(2)} MB JSON`
    : `${Math.round(bytes / 1024)} KB JSON`;
}
