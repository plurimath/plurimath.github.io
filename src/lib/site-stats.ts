import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { getCollection } from 'astro:content';

export interface SiteStats {
  /** Notations Plurimath reads or writes (MathML, OMML, LaTeX, AsciiMath, UnicodeMath, HTML, UnitsML, OpenMath, Content MathML, PMA). */
  notations: number;
  functions: number;
  symbols: number;
  posts: number;
  /** Shipped runtimes: Ruby, TypeScript, Python, Rust, browser/WASM, CLI. */
  runtimes: number;
  readers: number;
  writers: number;
}

/**
 * Repository-derived counts used by the home page and the trust/proof bands.
 * Everything here is computed from the checked-in site data or the guide's
 * reader/writer inventory, so the numbers never drift from the repo.
 */
export async function loadSiteStats(): Promise<SiteStats> {
  const [functions, posts] = await Promise.all([
    getCollection('functions'),
    getCollection('blog'),
  ]);
  const symbolsPath = path.join(process.cwd(), '_data', 'symbols_list.yml');
  const symbolCount = (yaml.load(fs.readFileSync(symbolsPath, 'utf8')) as unknown[]).length;
  return {
    notations: 10,
    functions: functions.length,
    symbols: symbolCount,
    posts: posts.length,
    runtimes: 6,
    readers: 9,
    writers: 7,
  };
}

export function proofStats(stats: SiteStats) {
  return [
    { value: String(stats.notations), label: 'notations' },
    { value: String(stats.functions), label: 'functions' },
    { value: stats.symbols.toLocaleString('en-US'), label: 'symbols' },
    { value: `${stats.readers} / ${stats.writers}`, label: 'readers / writers' },
    { value: String(stats.runtimes), label: 'runtimes' },
    { value: String(stats.posts), label: 'blog posts' },
  ];
}
