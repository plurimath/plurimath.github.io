import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import functionExamples from '../data/function-examples.json';

export interface RawSymbolEntry {
  html?: string[];
  asciimath?: string[];
  latex?: string[];
  unicodemath?: string[];
  mathml?: string[];
  omml?: string[];
}

/**
 * One symbol in the compact wire format the symbols page ships to the browser:
 *
 *   [presentation, asciimath[], latex[], unicodemath[], mathml[], omml[], functions[]]
 *
 * `presentation` is a MathML character entity (for example `&#x2200;`) that is
 * placed inside a `<math><mo>` element. `functions` lists the slugs of function
 * pages whose rendered example uses the symbol.
 */
export type SymbolRow = [
  string,
  string[],
  string[],
  string[],
  string[],
  string[],
  string[],
];

export const SYMBOL_COLUMNS = ['asciimath', 'latex', 'unicodemath', 'mathml', 'omml'] as const;

export const SYMBOL_PAGE_SIZE = 60;

const ENTITY_PATTERN = /&#x([0-9a-fA-F]+);/g;

function entityCodes(value: string): string[] {
  const codes = new Set<string>();
  for (const match of value.matchAll(ENTITY_PATTERN)) {
    codes.add(match[1].toLowerCase());
  }
  if (codes.size === 0) {
    for (const char of value) {
      const code = char.codePointAt(0);
      if (code !== undefined && code > 0x2000) codes.add(code.toString(16));
    }
  }
  return [...codes];
}

function presentationCode(value: string): string | null {
  const match = value.match(/&#x([0-9a-fA-F]+);/);
  if (match) return match[1].toLowerCase();
  for (const char of value) {
    const code = char.codePointAt(0);
    if (code !== undefined && code > 0x2000) return code.toString(16);
  }
  return null;
}

/**
 * Map a symbol's MathML entity to the function pages whose representative
 * rendered math uses that character inside an `<mo>`/`<mi>` element.
 */
function buildFunctionLinks(): Map<string, string[]> {
  const links = new Map<string, Set<string>>();
  const entries = functionExamples as unknown as Record<
    string,
    { math?: string | null }
  >;
  for (const [slug, entry] of Object.entries(entries)) {
    if (!entry.math) continue;
    const seen = new Set<string>();
    for (const match of entry.math.matchAll(
      /<(?:mo|mi)\b[^>]*>([\s\S]*?)<\/(?:mo|mi)>/g,
    )) {
      for (const code of entityCodes(match[1])) seen.add(code);
    }
    for (const code of seen) {
      const set = links.get(code) ?? new Set<string>();
      set.add(slug);
      links.set(code, set);
    }
  }
  const result = new Map<string, string[]>();
  for (const [code, set] of links) {
    result.set(code, [...set].sort((a, b) => a.localeCompare(b)));
  }
  return result;
}

/**
 * Load `_data/symbols_list.yml` (the canonical symbol data) into compact rows.
 * The same loader feeds the static HTML (first page, no-JS) and the JSON
 * payload used for filtering and pagination on the client.
 */
export function loadSymbols(): SymbolRow[] {
  const symbolsPath = path.join(process.cwd(), '_data', 'symbols_list.yml');
  const list = yaml.load(fs.readFileSync(symbolsPath, 'utf8')) as RawSymbolEntry[];
  const functionLinks = buildFunctionLinks();
  return list.map((entry) => {
    const presentation = entry.html?.[0] ?? entry.mathml?.[0] ?? '';
    const code = presentationCode(presentation);
    return [
      presentation,
      entry.asciimath ?? [],
      entry.latex ?? [],
      entry.unicodemath ?? [],
      entry.mathml ?? [],
      entry.omml ?? [],
      code ? (functionLinks.get(code) ?? []) : [],
    ];
  });
}
