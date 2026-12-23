#!/usr/bin/env node
// build-options-reference.mjs — render the Options table of
// `src/content/guide/number-formats.md` from the number formatter option
// schema (`src/data/number-formatter-options.json`, the `option_schema`
// section of plurimath-testsuite's `exports/number-formatter.json`,
// generated from `Plurimath::Formatter::OptionSchema`).
//
// The table is generated so the docs cannot drift from the schema the Ruby
// formatter validates against (plurimath#747). Run after the schema copy is
// refreshed:
//   node scripts/build-options-reference.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DATA = path.join(ROOT, 'src/data/number-formatter-options.json');
const PAGE = path.join(ROOT, 'src/content/guide/number-formats.md');
const BEGIN = '<!-- BEGIN GENERATED number-formatter-options -->';
const END = '<!-- END GENERATED number-formatter-options -->';

const schema = JSON.parse(fs.readFileSync(DATA, 'utf8')).options;

/** The standard profile's effective default: the defaults layer else the fallback. */
function formatDefault(spec) {
  const value = spec.defaults_layer ? spec.default : spec.fallback;
  if (value === null || value === undefined) return 'unset';
  if (typeof value === 'number' || typeof value === 'boolean') return `\`${value}\``;
  const symbol =
    spec.type === 'enum' || (spec.type === 'symbol' && (spec.recognized ?? []).includes(value));
  return symbol ? `\`:${value}\`` : `\`"${value}"\``;
}

function renderTable() {
  const rows = Object.entries(schema).map(
    ([name, spec]) => `| \`${name}\` | ${formatDefault(spec)} | ${spec.description} |`,
  );
  return ['| Option | Default | What it does |', '| --- | --- | --- |', ...rows].join('\n');
}

const current = fs.readFileSync(PAGE, 'utf8');
const start = current.indexOf(BEGIN);
const end = current.indexOf(END);
if (start < 0 || end < 0 || end < start) {
  console.error(`number-formats.md is missing the ${BEGIN} / ${END} markers`);
  process.exit(2);
}

const updated = `${current.slice(0, start)}${BEGIN}\n${renderTable()}\n${current.slice(end)}`;

if (process.argv.includes('--check')) {
  if (updated === current) {
    console.log('number-formats.md options table is current');
  } else {
    console.error(
      'the number-formats.md options table is out of date; run node scripts/build-options-reference.mjs',
    );
    process.exitCode = 1;
  }
} else {
  fs.writeFileSync(PAGE, updated);
  console.log(`updated number-formats.md options table (${Object.keys(schema).length} options)`);
}
