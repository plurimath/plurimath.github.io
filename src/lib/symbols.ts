import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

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
 *   [presentation, asciimath[], latex[], unicodemath[], mathml[], omml[]]
 *
 * `presentation` is a MathML character entity (for example `&#x2200;`) that is
 * placed inside a `<math><mo>` element.
 */
export type SymbolRow = [string, string[], string[], string[], string[], string[]];

export const SYMBOL_COLUMNS = ['asciimath', 'latex', 'unicodemath', 'mathml', 'omml'] as const;

export const SYMBOL_PAGE_SIZE = 60;

/**
 * Load `_data/symbols_list.yml` (the canonical symbol data) into compact rows.
 * The same loader feeds the static HTML (first page, no-JS) and the JSON
 * payload used for filtering and pagination on the client.
 */
export function loadSymbols(): SymbolRow[] {
  const symbolsPath = path.join(process.cwd(), '_data', 'symbols_list.yml');
  const list = yaml.load(fs.readFileSync(symbolsPath, 'utf8')) as RawSymbolEntry[];
  return list.map((entry) => [
    entry.html?.[0] ?? entry.mathml?.[0] ?? '',
    entry.asciimath ?? [],
    entry.latex ?? [],
    entry.unicodemath ?? [],
    entry.mathml ?? [],
    entry.omml ?? [],
  ]);
}
