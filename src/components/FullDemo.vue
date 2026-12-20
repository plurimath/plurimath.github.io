<template>
  <div class="demo-wrapper relative">
    <div
      v-if="loading"
      class="demo-overlay fixed inset-0 z-40 flex items-center justify-center bg-white/60 dark:bg-gray-950/60"
      role="status"
      aria-live="polite"
    >
      <div
        class="demo-loader h-11 w-11 animate-spin rounded-full border-4 border-gray-200 border-t-blue-700 dark:border-gray-800 dark:border-t-blue-400"
        aria-label="Loading converter"
      ></div>
    </div>

    <div
      v-if="errorMsg"
      id="flash-messages"
      role="alert"
      class="demo-flash mb-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white"
    >
      {{ errorMsg }}
    </div>

    <form
      class="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-950"
      @submit.prevent="runConvert"
    >
      <div id="demo-examples" class="flex flex-wrap items-center gap-2" aria-label="Examples">
        <span class="text-xs font-medium text-gray-500 dark:text-gray-400">Examples</span>
        <button
          v-for="example in examples"
          :key="example.label"
          type="button"
          class="rounded-full border border-gray-300 px-3 py-1 text-xs font-medium text-gray-600 transition hover:border-blue-500 hover:text-blue-700 dark:border-gray-700 dark:text-gray-300 dark:hover:border-blue-400 dark:hover:text-blue-400"
          :aria-label="`Load example: ${example.label}`"
          @click="applyExample(example)"
        >
          {{ example.label }}
        </button>
      </div>

      <div class="io-section grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-start">
        <div class="io-col flex flex-col gap-2">
          <div class="io-header flex flex-wrap items-center gap-2 text-sm font-medium">
            <label for="fromfmt" class="text-gray-600 dark:text-gray-300">Input</label>
            <select
              id="fromfmt"
              v-model="fromFmt"
              class="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm dark:border-gray-700 dark:bg-gray-900"
              @change="handleFromFormatChange"
            >
              <option value="asciimath">AsciiMath</option>
              <option value="omml">OMML</option>
              <option value="html">HTML</option>
              <option value="mathml">MathML</option>
              <option value="latex">LaTeX</option>
              <option value="unicode">UnicodeMath</option>
              <option value="unitsml">UnitsML</option>
            </select>
          </div>
          <textarea
            id="from"
            v-model="fromText"
            rows="6"
            aria-label="Input formula"
            placeholder="Enter a formula..."
            spellcheck="false"
            class="min-h-[140px] w-full rounded-lg border border-gray-300 bg-gray-50 p-3 font-mono text-sm dark:border-gray-700 dark:bg-gray-900"
            @input="scheduleConvert"
            @keydown.meta.enter.prevent="runConvert"
            @keydown.ctrl.enter.prevent="runConvert"
          ></textarea>
        </div>

        <div class="io-options flex flex-row flex-wrap items-center justify-center gap-4 md:flex-col md:pt-6">
          <button
            id="swap-button"
            type="button"
            class="swap-btn inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 transition hover:border-blue-500 hover:text-blue-700 dark:border-gray-700 dark:text-gray-200 dark:hover:text-blue-400"
            @click="swapInputOutput"
          >
            <span class="swap-icon text-base leading-none" aria-hidden="true">&#x21c4;</span>
            <span>Swap</span>
          </button>

          <label class="toggle-group flex cursor-pointer flex-col items-center gap-1.5 text-xs font-medium text-gray-600 dark:text-gray-300">
            <input
              id="engine-toggle"
              v-model="useMathJax"
              type="checkbox"
              class="sr-only"
              @change="handleRendererChange"
            />
            <span class="toggle-track"></span>
            <span id="toggle-state">{{ useMathJax ? 'MathJax' : 'Browser native' }}</span>
          </label>

          <label class="toggle-group flex cursor-pointer flex-col items-center gap-1.5 text-xs font-medium text-gray-600 dark:text-gray-300">
            <input
              id="inline-toggle"
              v-model="isInline"
              type="checkbox"
              class="sr-only"
              @change="runConvert"
            />
            <span class="toggle-track"></span>
            <span id="inline-state">{{ isInline ? 'Inline' : 'Block' }}</span>
          </label>
        </div>

        <div class="io-col flex flex-col gap-2">
          <div class="io-header flex flex-wrap items-center gap-2 text-sm font-medium">
            <label for="tofmt" class="text-gray-600 dark:text-gray-300">Output</label>
            <select
              id="tofmt"
              v-model="toFmt"
              class="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm dark:border-gray-700 dark:bg-gray-900"
              @change="scheduleConvert"
            >
              <option value="Asciimath">AsciiMath</option>
              <option value="Omml">OMML</option>
              <option value="Html">HTML</option>
              <option value="Mathml">MathML</option>
              <option value="Latex">LaTeX</option>
              <option value="Unicodemath">UnicodeMath</option>
            </select>
            <label v-if="toFmt === 'Mathml'" class="intent-check inline-flex items-center gap-1.5 text-sm font-normal">
              <input id="display-intent" v-model="displayIntent" type="checkbox" @change="runConvert" />
              <span>Display Intent</span>
            </label>
            <div class="ml-auto flex items-center gap-2">
              <button
                id="copy-link-button"
                type="button"
                class="copy-btn"
                aria-label="Copy a link to this conversion"
                @click="copyLink"
              >
                <span data-copy-label>{{ linkCopied ? 'Link copied' : 'Copy link' }}</span>
              </button>
              <button
                type="button"
                class="copy-btn disabled:cursor-not-allowed disabled:opacity-40"
                :data-copy="toText"
                :disabled="!toText"
                data-copy-target="output"
                aria-label="Copy the converted output"
              >
                <span data-copy-label>Copy</span>
              </button>
            </div>
          </div>
          <textarea
            id="to"
            :value="toText"
            readonly
            rows="6"
            aria-label="Output formula"
            spellcheck="false"
            class="min-h-[140px] w-full rounded-lg border border-gray-300 bg-gray-50 p-3 font-mono text-sm dark:border-gray-700 dark:bg-gray-900"
          ></textarea>
        </div>
      </div>

      <div
        id="preview"
        ref="previewEl"
        aria-label="Rendered preview"
        :data-renderer="useMathJax ? 'mathjax' : 'mathml'"
        class="min-h-[70px] overflow-x-auto rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-xl dark:border-gray-800 dark:bg-gray-900"
      ></div>

      <div class="flex items-center justify-between gap-2">
        <label for="math_tree" class="text-sm font-medium text-gray-600 dark:text-gray-300">Rendering Tree</label>
        <button
          type="button"
          class="copy-btn disabled:cursor-not-allowed disabled:opacity-40"
          :data-copy="treeText"
          :disabled="!treeText"
          data-copy-target="tree"
          aria-label="Copy the rendering tree"
        >
          <span data-copy-label>Copy</span>
        </button>
      </div>
      <textarea
        id="math_tree"
        :value="treeText"
        wrap="off"
        readonly
        rows="8"
        aria-label="Rendering tree"
        spellcheck="false"
        class="w-full rounded-lg border border-gray-300 bg-gray-50 p-3 font-mono text-xs dark:border-gray-700 dark:bg-gray-900"
      ></textarea>
    </form>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue';
import { DEMO_EXAMPLES, FORMAT_LABELS, copyText, describeError } from '../lib/demo.js';

const examples = DEMO_EXAMPLES;
const fromFmt = ref('asciimath');
const prevFromFmt = ref('asciimath');
const toFmt = ref('Mathml');
const fromText = ref('sum_(i=1)^n i^3=((n(n+1))/2)^2');
const toText = ref('');
const treeText = ref('');
const useMathJax = ref(true);
const isInline = ref(false);
const displayIntent = ref(false);
const loading = ref(false);
const errorMsg = ref('');
const linkCopied = ref(false);
const previewEl = ref(null);

let PlurimathClass = null;
let toMathmlFn = null;
let debounceTimer = null;
let linkTimer = null;
let lastMathml = '';

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function ensureMathJax() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('MathJax-script')) return;

  window.MathJax = {
    startup: {
      typeset: false,
      ready: () => {
        window.MathJax.startup.defaultReady();
        window.MathJax.startup.promise.then(() => {
          if (useMathJax.value) renderPreview();
        });
      },
    },
  };

  const script = document.createElement('script');
  script.id = 'MathJax-script';
  script.type = 'text/javascript';
  script.src = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js';
  script.async = true;
  document.head.appendChild(script);
}

async function renderPreview() {
  await nextTick();
  const el = previewEl.value;
  if (!el) return;
  window.MathJax?.typesetClear?.([el]);
  el.innerHTML = lastMathml;
  if (!useMathJax.value) return;
  ensureMathJax();
  if (window.MathJax?.typesetPromise) {
    try {
      await window.MathJax.typesetPromise([el]);
    } catch (err) {
      console.error(err);
    }
  }
}

function handleRendererChange() {
  renderPreview();
  syncUrl();
}

function runConvert() {
  errorMsg.value = '';
  if (!PlurimathClass) return;
  if (fromText.value.trim() === '') {
    toText.value = '';
    treeText.value = '';
    lastMathml = '';
    renderPreview();
    syncUrl();
    return;
  }

  try {
    const pm = new PlurimathClass(fromText.value, fromFmt.value);
    if (isInline.value && toMathmlFn) {
      lastMathml = toMathmlFn(pm.data, { displayStyle: false }).replace('display="block"', 'display="inline"');
    } else {
      lastMathml = pm.toMathml();
    }
    const useIntent = toFmt.value === 'Mathml' && displayIntent.value;
    toText.value = pm[`to${toFmt.value}`](useIntent);
    treeText.value = pm.toDisplay(toFmt.value === 'Html' ? 'mathml' : toFmt.value.toLowerCase());
    renderPreview();
  } catch (err) {
    console.error(err);
    toText.value = '';
    treeText.value = '';
    lastMathml = '';
    renderPreview();
    errorMsg.value = describeError(err);
  }
  syncUrl();
}

function handleFromFormatChange() {
  const previous = prevFromFmt.value;
  prevFromFmt.value = fromFmt.value;
  if (!PlurimathClass || fromText.value.trim() === '') {
    runConvert();
    return;
  }
  if (fromFmt.value === 'unitsml') {
    runConvert();
    return;
  }

  try {
    const pm = new PlurimathClass(fromText.value, previous);
    const targetMethod = fromFmt.value === 'unicode' ? 'toUnicodemath' : `to${capitalize(fromFmt.value)}`;
    fromText.value = pm[targetMethod]();
    runConvert();
  } catch (err) {
    console.error(err);
    errorMsg.value = `Could not convert the input to ${FORMAT_LABELS[fromFmt.value] ?? fromFmt.value}. ${describeError(err)}`;
    syncUrl();
  }
}

function swapInputOutput() {
  const prevTo = toText.value;
  if (!prevTo || prevTo.trim() === '') return;
  const oldFrom = fromFmt.value;
  const oldTo = toFmt.value;

  const toToFromMap = {
    Asciimath: 'asciimath',
    Omml: 'omml',
    Html: 'html',
    Mathml: 'mathml',
    Latex: 'latex',
    Unicodemath: 'unicode',
  };
  const fromToToMap = {
    asciimath: 'Asciimath',
    omml: 'Omml',
    html: 'Html',
    mathml: 'Mathml',
    latex: 'Latex',
    unicode: 'Unicodemath',
  };

  fromText.value = prevTo;
  fromFmt.value = toToFromMap[oldTo] || 'asciimath';
  prevFromFmt.value = fromFmt.value;
  toFmt.value = fromToToMap[oldFrom] || 'Mathml';
  displayIntent.value = false;
  isInline.value = false;
  runConvert();
}

function scheduleConvert() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(runConvert, 500);
}

function applyExample(example) {
  fromFmt.value = example.from;
  prevFromFmt.value = example.from;
  toFmt.value = example.to;
  fromText.value = example.formula;
  displayIntent.value = false;
  isInline.value = false;
  runConvert();
}

// Deep links from function pages and docs: /demo/?from=latex&to=mathml&formula=...
const QUERY_FROM = {
  asciimath: 'asciimath',
  ascii: 'asciimath',
  omml: 'omml',
  html: 'html',
  mathml: 'mathml',
  latex: 'latex',
  unicode: 'unicode',
  unicodemath: 'unicode',
  unitsml: 'unitsml',
};
const QUERY_TO = {
  asciimath: 'Asciimath',
  ascii: 'Asciimath',
  omml: 'Omml',
  html: 'Html',
  mathml: 'Mathml',
  latex: 'Latex',
  unicode: 'Unicodemath',
  unicodemath: 'Unicodemath',
};

function applyQueryParams() {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);
  const from = (params.get('from') ?? params.get('input') ?? '').toLowerCase();
  if (QUERY_FROM[from]) {
    fromFmt.value = QUERY_FROM[from];
    prevFromFmt.value = fromFmt.value;
  }
  const to = (params.get('to') ?? params.get('output') ?? '').toLowerCase();
  if (QUERY_TO[to]) toFmt.value = QUERY_TO[to];
  const formula = params.get('formula') ?? params.get('q');
  if (formula !== null) fromText.value = formula;
  const intent = params.get('intent');
  if (intent === '1' || intent === 'true') displayIntent.value = true;
  const inline = params.get('inline');
  if (inline === '1' || inline === 'true') isInline.value = true;
  const renderer = (params.get('renderer') ?? '').toLowerCase();
  if (renderer === 'mathml' || renderer === 'native') useMathJax.value = false;
}

function shareParams() {
  const params = new URLSearchParams();
  params.set('from', fromFmt.value);
  params.set('to', toFmt.value.toLowerCase());
  if (fromText.value.trim() !== '') params.set('formula', fromText.value);
  if (toFmt.value === 'Mathml' && displayIntent.value) params.set('intent', '1');
  if (isInline.value) params.set('inline', '1');
  if (!useMathJax.value) params.set('renderer', 'mathml');
  return params;
}

function shareUrl() {
  if (typeof window === 'undefined') return '';
  return `${window.location.origin}${window.location.pathname}?${shareParams().toString()}`;
}

function syncUrl() {
  if (typeof window === 'undefined') return;
  const query = shareParams().toString();
  const url = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
  window.history.replaceState(null, '', url);
}

async function copyLink() {
  const ok = await copyText(shareUrl());
  if (!ok) {
    errorMsg.value = 'Could not copy the link to the clipboard.';
    return;
  }
  linkCopied.value = true;
  clearTimeout(linkTimer);
  linkTimer = setTimeout(() => {
    linkCopied.value = false;
  }, 1600);
}

onMounted(async () => {
  applyQueryParams();
  loading.value = true;
  try {
    const mod = await import(/* @vite-ignore */ '/javascript/plurimath.js');
    await mod.initialize();
    PlurimathClass = mod.default;
    toMathmlFn = mod.toMathml;
    runConvert();
  } catch (err) {
    console.error('Failed to load plurimath.js:', err);
    errorMsg.value = 'Failed to load the Plurimath converter module. Reload the page to try again.';
  } finally {
    loading.value = false;
  }
});
</script>
