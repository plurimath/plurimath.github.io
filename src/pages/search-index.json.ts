import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { docsNav } from '../lib/docs-nav';
import { CORE_NOTATION_COUNT_WORD } from '../lib/notations';
import { solutionPages, solutionsHub } from '../data/solutions';
import { comparePages, compareHub } from '../data/compare';

/**
 * Client-side search payload for the header command palette
 * (`/search-index.json`). One flat list of pages, guides, functions, and
 * blog posts; the palette fetches it lazily on first open.
 */
interface SearchEntry {
  title: string;
  url: string;
  kind: 'Page' | 'Guide' | 'Function' | 'Blog';
  description: string;
  keywords: string;
}

const CORE_PAGES: SearchEntry[] = [
  {
    title: 'Home',
    url: '/',
    kind: 'Page',
    description: 'One formula, every notation.',
    keywords: 'plurimath home start',
  },
  {
    title: 'Live Demo',
    url: '/demo/',
    kind: 'Page',
    description: 'Convert a formula between notations in your browser.',
    keywords: 'demo converter play wasm browser',
  },
  {
    title: 'Functions',
    url: '/functions/',
    kind: 'Page',
    description: `Every supported function, with rendered examples in ${CORE_NOTATION_COUNT_WORD} core notations.`,
    keywords: 'functions reference symbols operators',
  },
  {
    title: 'Symbols',
    url: '/symbols/',
    kind: 'Page',
    description: 'The symbol table across AsciiMath, LaTeX, UnicodeMath, MathML, and OMML.',
    keywords: 'symbols table characters',
  },
  {
    title: 'Documentation',
    url: '/guide/',
    kind: 'Page',
    description: 'Guides for installation, notations, conversions, the CLI, and contributing.',
    keywords: 'docs guide documentation',
  },
  {
    title: 'API usage',
    url: '/usage/',
    kind: 'Page',
    description: 'The Ruby, JavaScript, Python, and Rust APIs.',
    keywords: 'api ruby python rust javascript usage',
  },
  {
    title: 'Specifications',
    url: '/specs/',
    kind: 'Page',
    description: 'Standards references for each notation and Plurimath specifications.',
    keywords: 'specs specifications standards mathml omml latex',
  },
  {
    title: 'Specification register',
    url: '/docs/',
    kind: 'Page',
    description:
      'The formal Plurimath specifications: the math model, uncertainty model, format interfaces, evaluation, and notations.',
    keywords: 'specification register pm 1001 model uncertainty interfaces evaluation notations',
  },
  {
    title: 'Blog',
    url: '/blog/',
    kind: 'Page',
    description: 'Updates on Plurimath development.',
    keywords: 'blog news posts',
  },
  {
    title: 'About',
    url: '/about/',
    kind: 'Page',
    description: 'What Plurimath is, the ecosystem around it, and how it is licensed.',
    keywords: 'about ecosystem license',
  },
  {
    title: 'Brand',
    url: '/brand/',
    kind: 'Page',
    description: 'The mark, wordmark, palette, and typography of the Plurimath identity.',
    keywords: 'brand logo design colors',
  },
  {
    title: 'Why Plurimath',
    url: '/why-plurimath/',
    kind: 'Page',
    description:
      'What sets Plurimath apart: one model across runtimes, notation breadth, standards provenance, units inside math, and the roadmap to SOTA.',
    keywords: 'why plurimath usp positioning roadmap sota compare',
  },
  {
    title: solutionsHub.title,
    url: solutionsHub.href,
    kind: 'Page',
    description: solutionsHub.description,
    keywords:
      'solutions use cases audiences publishing standards developers ai word office accessibility units quantities',
  },
  ...solutionPages.map((page): SearchEntry => ({
    title: page.title,
    url: page.href,
    kind: 'Page',
    description: page.description,
    keywords: `solutions use case ${page.keywords}`,
  })),
  {
    title: compareHub.title,
    url: compareHub.href,
    kind: 'Page',
    description: compareHub.description,
    keywords:
      'compare comparison alternatives texmath pandoc mathjax katex mathcat mathema unitsml ucum',
  },
  ...comparePages.map((page): SearchEntry => ({
    title: page.title,
    url: page.href,
    kind: 'Page',
    description: page.description,
    keywords: `compare comparison ${page.keywords}`,
  })),
];

const PAGES: SearchEntry[] = [...CORE_PAGES];

export const GET: APIRoute = async () => {
  const [functions, guides, posts] = await Promise.all([
    getCollection('functions'),
    getCollection('guide'),
    getCollection('blog'),
  ]);

  const guideDescriptions = new Map<string, string>();
  for (const group of docsNav) {
    for (const item of group.items) {
      guideDescriptions.set(item.href, item.description);
    }
  }

  const entries: SearchEntry[] = [...PAGES];

  for (const entry of guides.sort((a, b) => a.data.order - b.data.order)) {
    const url = `/guide/${entry.id}/`;
    entries.push({
      title: entry.data.title,
      url,
      kind: 'Guide',
      description: entry.data.description ?? guideDescriptions.get(url) ?? '',
      keywords: `guide docs ${entry.data.title}`,
    });
  }

  for (const fn of functions.sort((a, b) =>
    a.data.functionName.localeCompare(b.data.functionName),
  )) {
    entries.push({
      title: fn.data.functionName,
      url: `/functions/${fn.data.functionName}/`,
      kind: 'Function',
      description: `${fn.data.functionType} function — conversion examples in AsciiMath, LaTeX, MathML, OMML, and UnicodeMath.`,
      keywords: `function ${fn.data.functionType} ${fn.data.title.replace(/`/g, '')}`,
    });
  }

  for (const post of posts.sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  )) {
    entries.push({
      title: post.data.title,
      url: `/blog/${post.id}/`,
      kind: 'Blog',
      description: post.data.description ?? post.data.excerpt ?? '',
      keywords: `blog post ${post.data.title}`,
    });
  }

  return new Response(JSON.stringify(entries), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
