export interface SolutionPage {
  slug: string;
  href: string;
  /** Full title for the page and hub cards. */
  title: string;
  /** Short label for navigation menus. */
  navTitle: string;
  description: string;
  /** Compact one-line summary for the home band and footer. */
  summary: string;
  keywords: string;
}

export const solutionPages: SolutionPage[] = [
  {
    slug: 'publishing-standards',
    href: '/solutions/publishing-standards/',
    title: 'Publishing and standards bodies',
    navTitle: 'Publishing & standards',
    description:
      'One semantic model from authoring notation to MathML, OMML, and print-ready output, with publishing-authority number formats and a shared conformance corpus.',
    summary:
      'MathML 3/4, OMML, LaTeX, AsciiMath, UnicodeMath, UnitsML, and OpenMath to one model, with deterministic writers and publishing-authority number formats.',
    keywords:
      'publishing standards bodies ISO BIPM CalConnect Metanorma MathML OMML LaTeX AsciiMath UnicodeMath UnitsML OpenMath deterministic',
  },
  {
    slug: 'developers',
    href: '/solutions/developers/',
    title: 'Developers and APIs',
    navTitle: 'Developers & APIs',
    description:
      'Ruby, TypeScript, Rust, Python, browser/WASM, and the command line — one formula model and the same conversions across every runtime.',
    summary:
      'Install for Ruby, TypeScript, Rust, Python, the browser, or the CLI, then parse once and write any supported notation.',
    keywords:
      'developers API ruby gem typescript javascript npm rust crate python pypi wasm browser cli install SDK',
  },
  {
    slug: 'ai-pipelines',
    href: '/solutions/ai-pipelines/',
    title: 'AI and LLM pipelines',
    navTitle: 'AI & LLM pipelines',
    description:
      'Host-compiled, deterministic math for LLM and agent workflows: strict parse into one canonical model, typed errors, and byte-stable target notation.',
    summary:
      'Keep math out of probabilistic markup emission: parse on the host, validate, and compile to LaTeX, MathML, or OMML deterministically.',
    keywords:
      'AI LLM agents pipelines host-compiled deterministic math parsing validation diagnostics LaTeX MathML OMML',
  },
  {
    slug: 'word-office',
    href: '/solutions/word-office/',
    title: 'Word and Office documents',
    navTitle: 'Word & Office',
    description:
      'Convert between MathML and OMML so equations move between the web, standards source, and Microsoft Word documents.',
    summary:
      'Read and write OMML alongside MathML, LaTeX, and UnicodeMath, with display style and line-break controls.',
    keywords:
      'word office Microsoft OMML MathML docx conversion equations OfficeMath Word documents',
  },
  {
    slug: 'accessibility',
    href: '/solutions/accessibility/',
    title: 'Accessibility',
    navTitle: 'Accessibility',
    description:
      'MathML output with intent attributes for assistive technology, plus the roadmap for MathCAT speech and braille and WCAG 2.2 AA conformance.',
    summary:
      'Write MathML with intent attributes today; the MathCAT speech/braille bridge and WCAG path are planned in the SOTA roadmap.',
    keywords:
      'accessibility a11y MathML intent MathCAT speech braille WCAG assistive technology screen reader',
  },
  {
    slug: 'units-quantities',
    href: '/solutions/units-quantities/',
    title: 'Scientific units and quantities',
    navTitle: 'Units & quantities',
    description:
      'UnitsML inside formulas: parse units with the math, keep them through conversion, and format numbers to SI Brochure and publishing-authority conventions.',
    summary:
      'UnitsML units parsed inside formulas, number-format authorities including SI Brochure, and a roadmap for UnitsML 2.0 and UCUM interoperability.',
    keywords:
      'units quantities UnitsML SI Brochure UCUM metrology scientific numbers formatting BIPM',
  },
];

export const solutionsHub = {
  title: 'Solutions',
  href: '/solutions/',
  description:
    'Find the Plurimath entry point for your job: publishing and standards, application development, AI pipelines, Word documents, accessibility, or scientific units.',
};
