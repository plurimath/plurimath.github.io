import data from '../data/function-examples.json';

export interface FunctionExample {
  notation: 'asciimath' | 'latex' | 'mathml' | 'omml' | 'unicodemath';
  label: string;
  code: string;
  mathml: string | null;
  fallback?: boolean;
}

export interface FunctionExampleEntry {
  source: string | null;
  math: string | null;
  examples: FunctionExample[];
}

const entries = data as unknown as Record<string, FunctionExampleEntry>;

export function getFunctionEntry(slug: string): FunctionExampleEntry | undefined {
  return entries[slug];
}
