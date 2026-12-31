export interface ComparePage {
  slug: string;
  href: string;
  title: string;
  navTitle: string;
  subject: string;
  description: string;
  keywords: string;
}

export const comparePages: ComparePage[] = [
  {
    slug: 'texmath',
    href: '/compare/texmath/',
    title: 'Plurimath and texmath (Pandoc)',
    navTitle: 'texmath / Pandoc',
    subject: 'texmath',
    description:
      'A factual comparison of texmath, the Haskell math converter used by Pandoc, and Plurimath across formats, runtimes, units, and provenance.',
    keywords:
      'compare texmath pandoc Haskell math converter LaTeX MathML OMML eqn Typst StarMath',
  },
  {
    slug: 'mathjax-katex',
    href: '/compare/mathjax-katex/',
    title: 'Plurimath, MathJax, and KaTeX',
    navTitle: 'MathJax & KaTeX',
    subject: 'MathJax and KaTeX',
    description:
      'How a formula converter like Plurimath relates to browser math renderers such as MathJax and KaTeX — complementary layers, not substitutes.',
    keywords:
      'compare mathjax katex browser rendering display TeX MathML CHTML converter compiler',
  },
  {
    slug: 'mathcat',
    href: '/compare/mathcat/',
    title: 'Plurimath and MathCAT',
    navTitle: 'MathCAT',
    subject: 'MathCAT',
    description:
      'MathCAT turns MathML into speech and braille; Plurimath produces the MathML. Where the two meet and what the accessibility roadmap adds.',
    keywords:
      'compare mathcat accessibility speech braille ClearSpeak Nemeth UEB MathML intent screen reader',
  },
  {
    slug: 'mathema',
    href: '/compare/mathema/',
    title: 'Plurimath and mathema',
    navTitle: 'mathema',
    subject: 'mathema',
    description:
      'Mathema is a Rust shared-AST math engine with rendering; Plurimath is a multi-runtime standards stack with a shared conformance corpus.',
    keywords:
      'compare mathema rust shared AST LaTeX MathML OMML MTEF UnicodeMath SVG PNG rendering wasm',
  },
  {
    slug: 'unitsml-ucum',
    href: '/compare/unitsml-ucum/',
    title: 'UnitsML and UCUM for formulas',
    navTitle: 'UnitsML vs UCUM',
    subject: 'UnitsML and UCUM',
    description:
      'UnitsML is a semantic unit model; UCUM is the dominant compact code system in healthcare. How Plurimath treats both, and the interoperability roadmap.',
    keywords:
      'compare unitsml ucum units healthcare HL7 FHIR DICOM SI Brochure interoperability dual naming',
  },
];

export const compareHub = {
  title: 'Compare',
  href: '/compare/',
  description:
    'Dated, sourced comparisons of Plurimath with adjacent math conversion, rendering, accessibility, and units tools.',
};
