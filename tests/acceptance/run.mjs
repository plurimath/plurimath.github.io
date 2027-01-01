#!/usr/bin/env node
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { load as yamlLoad } from 'js-yaml';
import { marked } from 'marked';
import { emitNewsml, loadMarkdownPosts, validateOutput } from 'newsmlg2';

const ROOT_DIR = process.cwd();
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const args = new Set(process.argv.slice(2));
const skipBuild = args.has('--no-build') || process.env.SKIP_BUILD === '1';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.pdf': 'application/pdf',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.woff2': 'font/woff2',
};

const CORE_ROUTES = [
  {
    path: '/',
    markers: ['Convert between multiple math representation languages', 'Plurimath', 'Live Demo'],
  },
  {
    path: '/usage/',
    markers: ['Using Plurimath', 'Plurimath::Math.parse', 'plurimath.js'],
  },
  {
    path: '/guide/',
    markers: ['Documentation', 'Installation', 'Quick start', 'Conversion matrix'],
  },
  {
    path: '/guide/introduction/',
    markers: ['Introduction', 'One formula model'],
  },
  {
    path: '/guide/installation/',
    markers: ['Installation', 'gem install plurimath'],
  },
  {
    path: '/guide/quickstart/',
    markers: ['Quick start', 'Plurimath::Math.parse'],
  },
  {
    path: '/guide/notations/',
    markers: ['Notations and formats', 'UnicodeMath'],
  },
  {
    path: '/guide/conversions/',
    markers: ['Conversion matrix', 'AsciiMath'],
  },
  {
    path: '/guide/number-formats/',
    markers: ['Number formats', 'Plurimath::Formatter::Standard', 'NumberFormatter'],
  },
  {
    path: '/brand/',
    markers: ['The Plurimath brand', 'One formula, every notation', 'Ultramarine'],
  },
  {
    path: '/guide/cli/',
    markers: ['Command line', 'plurimath convert'],
  },
  {
    path: '/guide/contributing/',
    markers: ['Contributing', 'npm run check:conformance'],
  },
  {
    path: '/about/',
    markers: ['About Plurimath', 'plurimath-ts'],
  },
  {
    path: '/solutions/',
    markers: ['Solutions', 'Solutions by audience', 'Publishing and standards bodies'],
  },
  {
    path: '/solutions/publishing-standards/',
    markers: ['Publishing and standards bodies', 'Publishing-authority number formats'],
  },
  {
    path: '/solutions/developers/',
    markers: ['Developers and APIs', 'Runtimes and install'],
  },
  {
    path: '/solutions/ai-pipelines/',
    markers: ['AI and LLM pipelines', 'Roadmap: the LLM/agent contract'],
  },
  {
    path: '/solutions/word-office/',
    markers: ['Word and Office documents', 'OMML read and write'],
  },
  {
    path: '/solutions/accessibility/',
    markers: ['Accessibility', 'What is not shipped yet'],
  },
  {
    path: '/solutions/units-quantities/',
    markers: ['Scientific units and quantities', 'UnitsML inside formulas'],
  },
  {
    path: '/why-plurimath/',
    markers: ['Why Plurimath', 'Where we are not yet leading'],
  },
  {
    path: '/compare/',
    markers: ['Compare Plurimath', 'How to read these comparisons'],
  },
  {
    path: '/compare/texmath/',
    markers: ['Plurimath and texmath (Pandoc)', 'At a glance'],
  },
  {
    path: '/compare/mathjax-katex/',
    markers: ['Plurimath, MathJax, and KaTeX', 'How they fit together'],
  },
  {
    path: '/compare/mathcat/',
    markers: ['Plurimath and MathCAT', 'How they fit together'],
  },
  {
    path: '/compare/mathema/',
    markers: ['Plurimath and mathema', 'Where mathema is stronger'],
  },
  {
    path: '/compare/unitsml-ucum/',
    markers: ['UnitsML and UCUM for formulas', 'How to read the comparison'],
  },
  {
    path: '/functions/',
    markers: ['Plurimath supported functions', 'Unary', 'Binary', 'Ternary'],
  },
  {
    path: '/symbols/',
    markers: ['Plurimath supported symbols', 'AsciiMath', 'LaTeX', 'UnicodeMath', 'MathML', 'OMML'],
    forbiddenMarkers: ['{entry.html'],
  },
  {
    path: '/blog/',
    markers: ['Blog', 'Updates on Plurimath development', 'Introducing Plurimath'],
  },
  {
    path: '/specs/',
    markers: ['Specifications'],
  },
  {
    path: '/demo/',
    markers: ['Live Demo', 'Rendering Tree', 'Examples', 'Copy link', 'UnitsML', 'Shareable links'],
  },
  {
    path: '/blog/2023-08-11-introducing-plurimath/',
    markers: ['Introducing Plurimath', 'Background'],
  },
  {
    path: '/blog/2023-08-14-font-coverage-latex-symbols/',
    markers: ['Coverage of LaTeX math symbols in dedicated math fonts', 'STIX Two Math'],
  },
  {
    path: '/blog/2023-08-19-math-font-availability-licensing/',
    markers: ['Licensing and availability of math fonts'],
  },
  {
    path: '/blog/2023-08-21-using-plurimath/',
    markers: ['Using Plurimath'],
  },
  {
    path: '/blog/2024-04-04-unicodemath/',
    markers: ['UnicodeMath support in Plurimath'],
  },
  {
    path: '/blog/2024-04-08-unitsml/',
    markers: ['UnitsML support in Plurimath'],
  },
  {
    path: '/blog/2024-07-09-number-formatter/',
    markers: ['Number formatting support in Plurimath'],
  },
  {
    path: '/blog/2024-08-25-compatibility-wrappers/',
    markers: ['Compatibility wrappers for math symbols in Plurimath'],
  },
  {
    path: '/blog/2024-09-16-formula-number-formatting/',
    markers: ['Number formatting now supported in formulas'],
  },
  {
    path: '/blog/2024-09-18-intent-support/',
    markers: ['Plurimath now supports MathML intent'],
  },
  {
    path: '/blog/2025-04-10-split-on-linebreak/',
    markers: ['Preserving line breaks across math formats'],
  },
  {
    path: '/blog/2026-12-19-asciimath-js-and-asciimath-ruby/',
    markers: ['AsciiMath and Asciimath', 'ASCIIMathML.js', 'PM 1005'],
  },
];

const functionFilesDir = path.join(ROOT_DIR, 'src/content/functions');
const FUNCTION_ROUTES = fs.existsSync(functionFilesDir)
  ? fs
      .readdirSync(functionFilesDir)
      .filter((f) => f.endsWith('.md'))
      .sort()
      .map((f) => {
        const name = f.replace(/\.md$/, '');
        return {
          path: `/functions/${name}/`,
          markers: [name],
        };
      })
  : [];

const ROUTES = [...CORE_ROUTES, ...FUNCTION_ROUTES];

// The converter's entry and wasm filenames are content-hashed at build time;
// the generated manifest (src/generated/converter-manifest.js) names them.
// Read lazily: the manifest only exists after `npm run build`.
function hashedAsset(name) {
  const manifest = fs.readFileSync(
    path.join(ROOT_DIR, 'src/generated/converter-manifest.js'),
    'utf8',
  );
  const match = manifest.match(new RegExp(`/javascript/(${name})`));
  if (!match) throw new Error(`converter-manifest.js does not name a ${name} file`);
  return `/javascript/${match[1]}`;
}

function assetPaths() {
  return [
    '/javascript/plurimath.js',
    hashedAsset('converter-entry-[A-Za-z0-9]+\\.js'),
    hashedAsset('parsanol_bg-[0-9a-f]+\\.wasm'),
    '/mathjax/es5/tex-mml-chtml.js',
    '/sitemap-index.xml',
    '/assets/blog/2023-08-15_plurimath_latex_constants.pdf',
    '/rss.xml',
    '/symbols-data.json',
    '/search-index.json',
    '/brand/plurimath-logo-light.svg',
    '/brand/plurimath-logo-dark.svg',
    '/fonts/space-grotesk-latin.woff2',
  ];
}

const LEGACY_REDIRECTS = [
  { path: '/demo.html', target: '/demo/' },
  { path: '/specs.html', target: '/specs/' },
  { path: '/usage.html', target: '/usage/' },
  { path: '/symbols.html', target: '/symbols/' },
  { path: '/functions.html', target: '/functions/' },
  { path: '/sitemap.xml', target: '/sitemap-index.xml' },
];

const RAW_ADOC_PATTERNS = [
  { label: '[example] block', regex: /\[example\]/i },
  { label: '[source] block', regex: /\[source(?:,|\])/i },
  { label: 'block delimiter', regex: /={4,}/ },
  { label: 'xref', regex: /<<[^<>\s][^<>]*>>/ },
  { label: 'link macro', regex: /\blink:\S/i },
  { label: 'anchor', regex: /\[\[[^\]]+\]\]/ },
  { label: 'comment block', regex: /\/\/\/\// },
];

// Block-level AsciiDoc artifacts are matched against the raw HTML so that
// inline content such as <code>+</code> is not mistaken for a continuation line.
const RAW_ADOC_BLOCK_PATTERNS = [
  { label: 'definition list', regex: /<p>\s*[A-Za-z`(<][^<:\n]{0,80}::\s/ },
  { label: 'comment line', regex: /<p>\s*\/\/[^<]*<\/p>/ },
  { label: 'block title', regex: /<p>\s*\.[A-Za-z][^<]*<\/p>/ },
  { label: 'continuation line', regex: /<p>\s*\+\s*<\/p>/ },
];

let passed = 0;
let failed = 0;

function recordPass(label, detail = '') {
  passed += 1;
  console.log(`PASS  ${label}${detail ? ` — ${detail}` : ''}`);
}

function recordFail(label, detail = '') {
  failed += 1;
  console.error(`FAIL  ${label}${detail ? ` — ${detail}` : ''}`);
}

const HTML_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  '#39': "'",
  apos: "'",
  mdash: '—',
  ndash: '–',
  minus: '−',
  nbsp: ' ',
};

function htmlToText(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script[^>]*>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(amp|lt|gt|quot|#39|apos|mdash|ndash|minus|nbsp);/g, (_, name) => HTML_ENTITIES[name])
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTitle(html) {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return match ? htmlToText(match[1]) : '';
}

function htmlToLines(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script[^>]*>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, '\n')
    .replace(/&(amp|lt|gt|quot|#39|apos|mdash|ndash|minus|nbsp);/g, (_, name) => HTML_ENTITIES[name])
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function walkFiles(dir, extFilter = null) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, extFilter));
    } else if (!extFilter || full.endsWith(extFilter)) {
      results.push(full);
    }
  }
  return results;
}

function resolveDistFile(urlPath) {
  const cleanPath = decodeURIComponent(urlPath.split('?')[0]);
  const rel = cleanPath.replace(/^\/+/, '');

  const candidates = [];
  if (rel === '') {
    candidates.push(path.join(DIST_DIR, 'index.html'));
  } else if (rel.endsWith('/')) {
    candidates.push(path.join(DIST_DIR, rel, 'index.html'));
    candidates.push(path.join(DIST_DIR, rel));
  } else {
    candidates.push(path.join(DIST_DIR, rel));
    candidates.push(path.join(DIST_DIR, `${rel}.html`));
    candidates.push(path.join(DIST_DIR, rel, 'index.html'));
  }

  for (const candidate of candidates) {
    const resolved = path.resolve(candidate);
    if (!resolved.startsWith(DIST_DIR)) continue;
    if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
      return { filePath: resolved, status: 200 };
    }
  }

  const notFoundPath = path.join(DIST_DIR, '404.html');
  if (fs.existsSync(notFoundPath) && fs.statSync(notFoundPath).isFile()) {
    return { filePath: notFoundPath, status: 404 };
  }

  return { filePath: null, status: 404 };
}

function startStaticServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const { filePath, status } = resolveDistFile(req.url || '/');
      if (!filePath) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      res.writeHead(status, { 'Content-Type': contentType });
      fs.createReadStream(filePath).pipe(res);
    });

    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${address.port}` });
    });
  });
}

async function runBuildCheck() {
  if (skipBuild) {
    if (fs.existsSync(DIST_DIR)) {
      recordPass('build', 'skipped (--no-build / SKIP_BUILD=1), reusing existing dist/');
      return true;
    }
    recordFail('build', 'skipped build requested, but dist/ does not exist');
    return false;
  }

  const result = spawnSync('npm', ['run', 'build'], {
    cwd: ROOT_DIR,
    stdio: 'pipe',
    encoding: 'utf8',
    shell: process.platform === 'win32',
  });

  if (result.status === 0 && fs.existsSync(DIST_DIR)) {
    recordPass('build', 'npm run build succeeded');
    return true;
  }

  const stderr = (result.stderr || result.stdout || '').trim().split('\n').slice(-10).join('\n');
  recordFail('build', `npm run build exited with ${result.status}\n${stderr}`);
  return false;
}

async function runRouteChecks(baseUrl) {
  for (const route of ROUTES) {
    const url = `${baseUrl}${route.path}`;
    try {
      const res = await fetch(url);
      if (res.status !== 200) {
        recordFail(`route ${route.path}`, `expected HTTP 200, got ${res.status}`);
        continue;
      }
      const html = await res.text();
      const title = extractTitle(html);
      if (!title) {
        recordFail(`route ${route.path}`, 'missing or empty <title>');
        continue;
      }
      const text = htmlToText(html);
      const missingMarkers = route.markers.filter((m) => !text.includes(m));
      if (missingMarkers.length > 0) {
        recordFail(
          `route ${route.path}`,
          `missing content markers: ${missingMarkers.map((m) => JSON.stringify(m)).join(', ')}`
        );
        continue;
      }
      const foundForbidden = (route.forbiddenMarkers || []).filter((m) => html.includes(m));
      if (foundForbidden.length > 0) {
        recordFail(
          `route ${route.path}`,
          `forbidden markers found: ${foundForbidden.map((m) => JSON.stringify(m)).join(', ')}`
        );
        continue;
      }
      recordPass(`route ${route.path}`, `200, title="${title}"`);
    } catch (err) {
      recordFail(`route ${route.path}`, err.message);
    }
  }

  for (const assetPath of assetPaths()) {
    try {
      const res = await fetch(`${baseUrl}${assetPath}`);
      if (res.status !== 200) {
        recordFail(`asset ${assetPath}`, `expected HTTP 200, got ${res.status}`);
      } else {
        recordPass(`asset ${assetPath}`, '200');
      }
    } catch (err) {
      recordFail(`asset ${assetPath}`, err.message);
    }
  }

  try {
    const unknownPath = '/this-route-does-not-exist-acceptance-check';
    const res = await fetch(`${baseUrl}${unknownPath}`);
    const body = await res.text();
    const notFoundFile = path.join(DIST_DIR, '404.html');
    const has404File = fs.existsSync(notFoundFile);
    const expected404 = has404File ? fs.readFileSync(notFoundFile, 'utf8') : '';

    if (res.status !== 404) {
      recordFail(`route ${unknownPath} (404)`, `expected HTTP 404, got ${res.status}`);
    } else if (!has404File || body !== expected404) {
      recordFail(`route ${unknownPath} (404)`, 'response did not serve dist/404.html');
    } else {
      recordPass(`route ${unknownPath} (404)`, '404 status with dist/404.html fallback');
    }
  } catch (err) {
    recordFail('route 404 fallback', err.message);
  }
}

async function runAsciidocLeakChecks() {
  const blogDir = path.join(DIST_DIR, 'blog');
  const pages = fs.existsSync(blogDir) ? walkFiles(blogDir, '.html') : [];

  if (pages.length === 0) {
    recordFail('asciidoc: blog pages', 'no built blog pages found under dist/blog');
    return;
  }

  for (const page of pages) {
    const rel = path.relative(DIST_DIR, page);
    const html = fs.readFileSync(page, 'utf8');
    const lines = htmlToLines(html);
    const leaks = [];

    for (const { label, regex } of RAW_ADOC_PATTERNS) {
      const line = lines.find((value) => regex.test(value));
      if (line) {
        leaks.push(`${label} (${JSON.stringify(line.slice(0, 80))})`);
      }
    }

    for (const { label, regex } of RAW_ADOC_BLOCK_PATTERNS) {
      const match = html.match(regex);
      if (match) {
        leaks.push(`${label} (${JSON.stringify(match[0].slice(0, 80))})`);
      }
    }

    if (leaks.length === 0) {
      recordPass(`asciidoc: ${rel}`, 'no raw AsciiDoc markers');
    } else {
      recordFail(`asciidoc: ${rel}`, `raw AsciiDoc markers found: ${leaks.join('; ')}`);
    }
  }
}

async function runRedirectChecks(baseUrl) {
  for (const redirect of LEGACY_REDIRECTS) {
    try {
      const res = await fetch(`${baseUrl}${redirect.path}`);
      const body = await res.text();
      if (res.status !== 200) {
        recordFail(`redirect ${redirect.path}`, `expected HTTP 200, got ${res.status}`);
        continue;
      }
      const hasRefresh = /http-equiv=["']refresh["']/i.test(body);
      const targetsCleanRoute = body.includes(redirect.target);
      if (hasRefresh && targetsCleanRoute) {
        recordPass(`redirect ${redirect.path}`, `meta-refresh to ${redirect.target}`);
      } else {
        recordFail(
          `redirect ${redirect.path}`,
          `missing meta-refresh to ${redirect.target} (refresh=${hasRefresh}, target=${targetsCleanRoute})`
        );
      }
    } catch (err) {
      recordFail(`redirect ${redirect.path}`, err.message);
    }
  }
}

async function runThemeChecks(baseUrl) {
  try {
    const res = await fetch(`${baseUrl}/`);
    const html = await res.text();
    const headerMatch = html.match(/<header\b[^>]*>[\s\S]*?<\/header>/i);
    const headerHtml = headerMatch ? headerMatch[0] : '';
    const hasToggle =
      Boolean(headerHtml) &&
      (/theme-toggle/i.test(headerHtml) ||
        /aria-label=["'][^"']*(?:dark|light|theme)[^"']*["']/i.test(headerHtml));

    if (hasToggle) {
      recordPass('theme: toggle in header', 'theme toggle control found in <header>');
    } else {
      recordFail('theme: toggle in header', 'no theme toggle control found in <header>');
    }
  } catch (err) {
    recordFail('theme: toggle in header', err.message);
  }

  try {
    const cssFiles = walkFiles(DIST_DIR, '.css');
    const htmlFiles = walkFiles(DIST_DIR, '.html');
    const darkSelectorRe = /(\.dark\b|\[data-theme\s*=\s*["']?dark["']?\])/;

    let matchedSource = null;
    for (const file of cssFiles) {
      const content = fs.readFileSync(file, 'utf8');
      if (darkSelectorRe.test(content)) {
        matchedSource = path.relative(ROOT_DIR, file);
        break;
      }
    }

    if (!matchedSource) {
      for (const file of htmlFiles) {
        const content = fs.readFileSync(file, 'utf8');
        const styles = [...content.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)];
        if (styles.some((m) => darkSelectorRe.test(m[1]))) {
          matchedSource = `${path.relative(ROOT_DIR, file)} (<style>)`;
          break;
        }
      }
    }

    if (matchedSource) {
      recordPass('theme: dark CSS', `dark theme selector found in ${matchedSource}`);
    } else {
      recordFail('theme: dark CSS', 'no .dark or [data-theme="dark"] selector found in dist/ CSS');
    }
  } catch (err) {
    recordFail('theme: dark CSS', err.message);
  }
}

async function runNewsmlChecks(baseUrl) {
  const cfg = yamlLoad(fs.readFileSync(path.join(ROOT_DIR, 'spoke.yaml'), 'utf8'));
  const newsDataDir = path.join(ROOT_DIR, cfg.outDir);
  const feedPath = path.join(newsDataDir, 'newsml.xml');

  try {
    const res = await fetch(`${baseUrl}/news-data/newsml.xml`);
    if (res.status === 200) {
      recordPass('newsml: GET /news-data/newsml.xml', '200');
    } else {
      recordFail('newsml: GET /news-data/newsml.xml', `expected HTTP 200, got ${res.status}`);
    }
  } catch (err) {
    recordFail('newsml: GET /news-data/newsml.xml', err.message);
  }

  const validationErrors = validateOutput(newsDataDir);
  if (validationErrors.length === 0) {
    recordPass('newsml: validateOutput', '0 errors');
  } else {
    recordFail('newsml: validateOutput', validationErrors.join('; '));
  }

  const posts = loadMarkdownPosts({ contentDir: path.join(ROOT_DIR, cfg.contentDir) });
  const expectedIds = posts.map((p) => `${p.date}-${p.slug}`).sort();

  const articlesDir = path.join(newsDataDir, 'articles');
  const actualIds = fs.existsSync(articlesDir)
    ? fs
        .readdirSync(articlesDir, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
        .sort()
    : [];

  const missingPackages = expectedIds.filter((id) => !actualIds.includes(id));
  const extraPackages = actualIds.filter((id) => !expectedIds.includes(id));
  const incompletePackages = actualIds.filter(
    (id) =>
      !fs.existsSync(path.join(articlesDir, id, 'newsml.xml')) ||
      !fs.existsSync(path.join(articlesDir, id, 'body.md'))
  );

  if (
    expectedIds.length > 0 &&
    missingPackages.length === 0 &&
    extraPackages.length === 0 &&
    incompletePackages.length === 0
  ) {
    recordPass('newsml: article packages', `${actualIds.length} package(s) match dated posts`);
  } else {
    recordFail(
      'newsml: article packages',
      `expected=${expectedIds.length} actual=${actualIds.length} missing=[${missingPackages.join(',')}] extra=[${extraPackages.join(',')}] incomplete=[${incompletePackages.join(',')}]`
    );
  }

  const feedXml = fs.existsSync(feedPath) ? fs.readFileSync(feedPath, 'utf8') : '';
  const newsItemCount = (feedXml.match(/<newsItem\b/g) || []).length;
  if (newsItemCount === posts.length) {
    recordPass('newsml: <newsItem> count', `${newsItemCount} item(s)`);
  } else {
    recordFail('newsml: <newsItem> count', `expected ${posts.length}, got ${newsItemCount}`);
  }

  const canonicals = [...feedXml.matchAll(/<link\s+rel="irel:canonical"\s+href="([^"]+)"\s*\/>/g)].map(
    (m) => m[1]
  );
  const expectedCanonicals = posts.map(
    (p) => `https://www.plurimath.org/blog/${p.date}-${p.slug}/`
  );
  const canonicalMismatch =
    canonicals.length !== expectedCanonicals.length ||
    expectedCanonicals.some((c, i) => canonicals[i] !== c);
  const missingPages = posts
    .map((p) => `${p.date}-${p.slug}`)
    .filter((id) => !fs.existsSync(path.join(DIST_DIR, 'blog', id, 'index.html')));

  if (!canonicalMismatch && missingPages.length === 0) {
    recordPass('newsml: canonicals & built pages', `${canonicals.length} canonical(s) verified`);
  } else {
    recordFail(
      'newsml: canonicals & built pages',
      `canonicalMismatch=${canonicalMismatch}, missingPages=[${missingPages.join(',')}]`
    );
  }

  const tmpOutDir = fs.mkdtempSync(path.join(os.tmpdir(), 'newsml-reemit-'));
  try {
    // Mirror scripts/emit-newsml.mjs: the canonical is the page's final URL,
    // with the trailing slash Astro's directory pages are served at.
    const canonicalBase = cfg.base.replace(/\/$/, '');
    const postsPath = cfg.postsPath ?? 'blog';
    emitNewsml({
      spoke: { id: cfg.id, name: cfg.name, base: cfg.base, guidPrefix: cfg.guidPrefix, postsPath },
      posts: posts.map((p) => ({
        ...p,
        canonical: `${canonicalBase}/${postsPath}/${p.date}-${p.slug}/`,
      })),
      outDir: tmpOutDir,
      renderBody: (md) => marked.parse(md, { async: false }),
    });

    const relFiles = (dir) =>
      walkFiles(dir)
        .map((f) => path.relative(dir, f))
        .sort();

    const expectedFiles = relFiles(newsDataDir);
    const reemitFiles = relFiles(tmpOutDir);
    const diffFiles =
      expectedFiles.length !== reemitFiles.length ||
      expectedFiles.some(
        (rel, i) =>
          rel !== reemitFiles[i] ||
          Buffer.compare(
            fs.readFileSync(path.join(newsDataDir, rel)),
            fs.readFileSync(path.join(tmpOutDir, rel))
          ) !== 0
      );

    if (!diffFiles) {
      recordPass('newsml: deterministic re-emit', `${expectedFiles.length} file(s) byte-identical`);
    } else {
      recordFail('newsml: deterministic re-emit', 're-emitted output differed from dist/news-data');
    }
  } finally {
    fs.rmSync(tmpOutDir, { recursive: true, force: true });
  }
}

function runGitTrackedBuildCheck() {
  try {
    const tracked = execFileSync('git', ['ls-files'], {
      cwd: ROOT_DIR,
      encoding: 'utf8',
    })
      .split(/\r?\n/)
      .filter(Boolean);

    const forbidden = tracked.filter((f) =>
      /^(dist|\.astro|node_modules)(\/|$)/.test(f)
    );

    if (forbidden.length === 0) {
      recordPass('git: no committed build output', '0 tracked files under dist/, .astro/, node_modules/');
    } else {
      recordFail(
        'git: no committed build output',
        `found tracked build files: ${forbidden.slice(0, 10).join(', ')}`
      );
    }
  } catch (err) {
    recordFail('git: no committed build output', err.message);
  }
}

async function runSymbolsPerformanceCheck(baseUrl) {
  try {
    const res = await fetch(`${baseUrl}/symbols/`);
    const html = await res.text();
    const bytes = Buffer.byteLength(html, 'utf8');
    const rowCount = (html.match(/<tr[^>]*data-symbol-row/g) || []).length;
    // Detect a MathJax script/stylesheet load rather than any mention of the
    // name: navigation links (for example the MathJax/KaTeX comparison) are
    // expected to mention MathJax without loading the library.
    const hasMathjax =
      /<(?:script|link)\b[^>]*(?:src|href)\s*=\s*["'][^"']*mathjax/i.test(html) ||
      /\/mathjax\/(?:es5|tex)/i.test(html);

    if (bytes < 200 * 1024) {
      recordPass('symbols: HTML weight', `${bytes} bytes (previously 862750)`);
    } else {
      recordFail('symbols: HTML weight', `expected < 204800 bytes, got ${bytes}`);
    }

    if (rowCount > 0 && rowCount <= 80) {
      recordPass('symbols: server-rendered rows', `${rowCount} rows in static HTML`);
    } else {
      recordFail('symbols: server-rendered rows', `expected 1-80 rows, got ${rowCount}`);
    }

    if (!hasMathjax) {
      recordPass('symbols: no MathJax on the page', 'no MathJax script is loaded');
    } else {
      recordFail('symbols: no MathJax on the page', 'MathJax is still loaded on /symbols/');
    }
  } catch (err) {
    recordFail('symbols: performance', err.message);
  }

  try {
    const res = await fetch(`${baseUrl}/symbols-data.json`);
    const data = await res.json();
    const expected = yamlLoad(
      fs.readFileSync(path.join(ROOT_DIR, '_data', 'symbols_list.yml'), 'utf8')
    ).length;
    if (res.status === 200 && Array.isArray(data) && data.length === expected) {
      recordPass(
        'symbols: data payload',
        `${data.length} rows in /symbols-data.json (${Buffer.byteLength(JSON.stringify(data), 'utf8')} bytes)`
      );
    } else {
      recordFail(
        'symbols: data payload',
        `expected ${expected} rows, got status ${res.status} and ${Array.isArray(data) ? data.length : 'non-array'}`
      );
    }
  } catch (err) {
    recordFail('symbols: data payload', err.message);
  }
}

async function runFunctionSymbolChecks(baseUrl) {
  // Function pages show the function's representative math rendered with
  // native MathML (not only its source code in each notation).
  try {
    const res = await fetch(`${baseUrl}/functions/`);
    const html = await res.text();
    const cards = (html.match(/<li\b[^>]*data-functions-item/g) || []).length;
    const maths = (html.match(/<math\b/g) || []).length;
    const expected = FUNCTION_ROUTES.length;
    if (res.status === 200 && cards === expected && maths >= expected - 2) {
      recordPass('functions: rendered representative symbols', `${maths} <math> previews across ${cards} function cards`);
    } else {
      recordFail(
        'functions: rendered representative symbols',
        `expected ~${expected} cards+math previews, got cards=${cards} maths=${maths}`
      );
    }
  } catch (err) {
    recordFail('functions: rendered representative symbols', err.message);
  }

  try {
    const res = await fetch(`${baseUrl}/functions/int/`);
    const html = await res.text();
    const hasSpecimen =
      html.includes('fn-specimen-panel-asciimath') &&
      html.includes('fn-specimen-tab-latex') &&
      html.includes('/demo/?from=asciimath') &&
      /<math\b/.test(html);
    const hasCopy = /data-copy=/.test(html);
    if (res.status === 200 && hasSpecimen && hasCopy) {
      recordPass('functions: int page renders specimen + demo deep link', 'notation tabs, MathML, copy button');
    } else {
      recordFail(
        'functions: int page renders specimen + demo deep link',
        `status=${res.status} specimen=${hasSpecimen} copy=${hasCopy}`
      );
    }
  } catch (err) {
    recordFail('functions: int page renders specimen + demo deep link', err.message);
  }

  try {
    const res = await fetch(`${baseUrl}/search-index.json`);
    const data = await res.json();
    const fnEntries = Array.isArray(data) ? data.filter((entry) => entry.kind === 'Function').length : 0;
    if (res.status === 200 && Array.isArray(data) && fnEntries === FUNCTION_ROUTES.length) {
      recordPass('search: index payload', `${data.length} entries, ${fnEntries} functions`);
    } else {
      recordFail('search: index payload', `expected array with ${FUNCTION_ROUTES.length} functions, got fnEntries=${fnEntries}`);
    }
  } catch (err) {
    recordFail('search: index payload', err.message);
  }

  try {
    const res = await fetch(`${baseUrl}/search-index.json`);
    const data = await res.json();
    const expectedUrls = [
      '/solutions/',
      '/solutions/publishing-standards/',
      '/solutions/developers/',
      '/solutions/ai-pipelines/',
      '/solutions/word-office/',
      '/solutions/accessibility/',
      '/solutions/units-quantities/',
      '/why-plurimath/',
      '/compare/',
      '/compare/texmath/',
      '/compare/mathjax-katex/',
      '/compare/mathcat/',
      '/compare/mathema/',
      '/compare/unitsml-ucum/',
    ];
    const urls = new Set(Array.isArray(data) ? data.map((entry) => entry.url) : []);
    const missing = expectedUrls.filter((url) => !urls.has(url));
    if (res.status === 200 && Array.isArray(data) && missing.length === 0) {
      recordPass('search: solutions and compare pages', `${expectedUrls.length} new page entries indexed`);
    } else {
      recordFail('search: solutions and compare pages', `missing: ${missing.join(', ')}`);
    }
  } catch (err) {
    recordFail('search: solutions and compare pages', err.message);
  }
}

async function runDemoChecks(baseUrl) {
  const formatOptions = ['asciimath', 'latex', 'unicode', 'mathml', 'omml', 'html', 'unitsml'];
  const exampleLabels = [
    'Sum of cubes',
    'Quadratic formula',
    'Definite integral',
    'Matrix',
    'Inline units',
    'UnitsML unit',
  ];

  try {
    const res = await fetch(`${baseUrl}/demo/`);
    const html = await res.text();
    const missingFormats = formatOptions.filter((format) => !html.includes(`value="${format}"`));
    const missingExamples = exampleLabels.filter((label) => !html.includes(label));
    const controls = [
      'id="swap-button"',
      'id="engine-toggle"',
      'id="inline-toggle"',
      'id="display-intent"',
      'id="copy-link-button"',
      'id="math_tree"',
      'data-copy-target="output"',
      'data-copy-target="tree"',
    ].filter((marker) => !html.includes(marker));
    if (res.status === 200 && missingFormats.length === 0 && missingExamples.length === 0 && controls.length === 0) {
      recordPass(
        'demo: form controls, UnitsML input and examples',
        `${formatOptions.length} input formats, ${exampleLabels.length} examples, copy and share controls`
      );
    } else {
      recordFail(
        'demo: form controls, UnitsML input and examples',
        `status=${res.status} formats=[${missingFormats.join(',')}] examples=[${missingExamples.join(',')}] controls=[${controls.join(',')}]`
      );
    }
  } catch (err) {
    recordFail('demo: form controls, UnitsML input and examples', err.message);
  }

  try {
    const res = await fetch(`${baseUrl}/`);
    const html = await res.text();
    const hasHomeDemo =
      html.includes('id="open-full-demo"') &&
      html.includes('value="unitsml"') &&
      html.includes('data-copy-target="output"') &&
      exampleLabels.every((label) => html.includes(label));
    if (res.status === 200 && hasHomeDemo) {
      recordPass('demo: homepage converter features', 'examples, UnitsML input, copy button and full-demo link');
    } else {
      recordFail('demo: homepage converter features', `status=${res.status} hasHomeDemo=${hasHomeDemo}`);
    }
  } catch (err) {
    recordFail('demo: homepage converter features', err.message);
  }
}

async function main() {
  console.log('Running acceptance tests...\n');

  const buildOk = await runBuildCheck();

  if (buildOk) {
    const { server, baseUrl } = await startStaticServer();
    try {
      await runRouteChecks(baseUrl);
      await runSymbolsPerformanceCheck(baseUrl);
      await runFunctionSymbolChecks(baseUrl);
      await runDemoChecks(baseUrl);
      await runRedirectChecks(baseUrl);
      await runAsciidocLeakChecks();
      await runThemeChecks(baseUrl);
      await runNewsmlChecks(baseUrl);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  }

  runGitTrackedBuildCheck();

  const total = passed + failed;
  console.log(`\nSummary: ${passed}/${total} passed, ${failed} failed`);
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
