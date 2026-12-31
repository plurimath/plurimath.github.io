export interface RuntimeInfo {
  name: string;
  packageName: string;
  href: string;
  description: string;
  install: string;
  requires: string;
}

/** The shipped runtimes, with links to the Installation guide anchors. */
export const runtimes: RuntimeInfo[] = [
  {
    name: 'Ruby',
    packageName: 'plurimath',
    href: '/guide/installation/#ruby',
    description: 'The reference implementation, with every notation reader and writer.',
    install: 'gem install plurimath',
    requires: 'Ruby 3.2+',
  },
  {
    name: 'TypeScript / JavaScript',
    packageName: '@plurimath/plurimath',
    href: '/guide/installation/#typescript-and-javascript',
    description: 'Native TypeScript port for Node.js 22+ and bundlers, with per-format subpaths.',
    install: 'npm install @plurimath/plurimath',
    requires: 'Node.js 22+',
  },
  {
    name: 'Python',
    packageName: 'plurimath',
    href: '/guide/installation/#python',
    description: 'PyO3 bindings to the Rust engines; format coverage is still filling out.',
    install: 'pip install plurimath',
    requires: 'Python 3.10+',
  },
  {
    name: 'Rust',
    packageName: 'plurimath',
    href: '/guide/installation/#rust',
    description: 'The format facade and numeric evaluator published on crates.io.',
    install: 'cargo add plurimath',
    requires: 'Rust 1.95',
  },
  {
    name: 'Browser / WASM',
    packageName: '/javascript/plurimath.js',
    href: '/guide/installation/#browser-module',
    description: 'WebAssembly build of the TypeScript port; powers the live demo on this site.',
    install: 'import Plurimath, { initialize } from "https://www.plurimath.org/javascript/plurimath.js"',
    requires: 'WebAssembly support',
  },
  {
    name: 'Command line',
    packageName: 'plurimath convert',
    href: '/guide/installation/#command-line',
    description: 'Shipped by both the Ruby gem and the npm package.',
    install: 'plurimath convert --from asciimath --to mathml formula.txt',
    requires: 'Ruby gem or npm package',
  },
];
