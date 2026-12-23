export interface DocsNavItem {
  title: string;
  href: string;
  description: string;
}

export interface DocsNavGroup {
  label: string;
  items: DocsNavItem[];
}

export const docsNav: DocsNavGroup[] = [
  {
    label: 'Getting started',
    items: [
      {
        title: 'Introduction',
        href: '/guide/introduction/',
        description:
          'What Plurimath is, the common formula model, and the notations it connects.',
      },
      {
        title: 'Installation',
        href: '/guide/installation/',
        description:
          'Install for Ruby, TypeScript and JavaScript, Python, Rust, the browser, or the command line.',
      },
      {
        title: 'Quick start',
        href: '/guide/quickstart/',
        description:
          'Parse a formula and convert it to any supported notation in a few lines.',
      },
    ],
  },
  {
    label: 'Guides',
    items: [
      {
        title: 'Notations and formats',
        href: '/guide/notations/',
        description:
          'MathML, OMML, LaTeX math, AsciiMath, UnicodeMath, HTML, and UnitsML at a glance.',
      },
      {
        title: 'Conversion matrix',
        href: '/guide/conversions/',
        description:
          'Which inputs convert to which outputs, with the options that shape the result.',
      },
      {
        title: 'Number formats',
        href: '/guide/number-formats/',
        description:
          'Localized decimals, digit grouping, precision, scientific and base notation, and number authorities.',
      },
{
  title: 'Ractor and thread safety',
  href: '/guide/ractor-safety/',
  description:
    'Using Plurimath from Ruby Ractors and concurrent threads: warm-up, configuration, caches and errors.',
},
      {
        title: 'Command line',
        href: '/guide/cli/',
        description:
          'Convert formulas from a shell with the Ruby gem and TypeScript CLIs.',
      },
      {
        title: 'API usage',
        href: '/usage/',
        description:
          'The Ruby, JavaScript, Python, and Rust APIs: parsing, conversion methods, and options.',
      },
    ],
  },
  {
    label: 'Reference',
    items: [
      {
        title: 'Functions',
        href: '/functions/',
        description:
          'Every supported function, with examples in AsciiMath, LaTeX, MathML, OMML, and UnicodeMath.',
      },
      {
        title: 'Symbols',
        href: '/symbols/',
        description:
          'The symbol table across AsciiMath, LaTeX, UnicodeMath, MathML, and OMML.',
      },
      {
        title: 'Specifications',
        href: '/specs/',
        description: 'Standards references for each notation and Plurimath specifications.',
      },
      {
        title: 'Specification register',
        href: '/docs/',
        description:
          'The formal Plurimath specifications: the math model, uncertainty model, format interfaces, evaluation, and notations.',
      },
    ],
  },
  {
    label: 'Project',
    items: [
      {
        title: 'Contributing',
        href: '/guide/contributing/',
        description:
          'Repository layout, local development, and the checks a change must pass.',
      },
      {
        title: 'About',
        href: '/about/',
        description:
          'What Plurimath is, the ecosystem of libraries around it, and how it is licensed.',
      },
      {
        title: 'Brand',
        href: '/brand/',
        description:
          'The mark, wordmark, palette, and typography of the Plurimath identity.',
      },
    ],
  },
];

export function isActiveHref(activePath: string, href: string): boolean {
  if (href === '/guide/') return activePath === '/guide/';
  return activePath === href || activePath.startsWith(href);
}
