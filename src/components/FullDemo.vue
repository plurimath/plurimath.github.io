<template>
  <div class="demo-wrapper relative">
    <div
      v-if="loading"
      class="demo-overlay fixed inset-0 z-40 flex items-center justify-center bg-white/60 dark:bg-gray-950/60"
    >
      <div
        class="demo-loader h-11 w-11 animate-spin rounded-full border-4 border-gray-200 border-t-blue-700 dark:border-gray-800 dark:border-t-blue-400"
        aria-label="Converting"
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
      @submit.prevent
    >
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
            </select>
          </div>
          <textarea
            id="from"
            v-model="fromText"
            rows="6"
            aria-label="Input formula"
            placeholder="Enter a formula..."
            class="min-h-[140px] w-full rounded-lg border border-gray-300 bg-gray-50 p-3 font-mono text-sm dark:border-gray-700 dark:bg-gray-900"
            @input="scheduleConvert"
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
              @change="renderPreview"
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
          </div>
          <textarea
            id="to"
            :value="toText"
            readonly
            rows="6"
            aria-label="Output formula"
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

      <label for="math_tree" class="text-sm font-medium text-gray-600 dark:text-gray-300">Rendering Tree</label>
      <textarea
        id="math_tree"
        :value="treeText"
        wrap="off"
        readonly
        rows="8"
        class="w-full rounded-lg border border-gray-300 bg-gray-50 p-3 font-mono text-xs dark:border-gray-700 dark:bg-gray-900"
      ></textarea>
    </form>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue';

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
const previewEl = ref(null);

let PlurimathClass = null;
let toMathmlFn = null;
let debounceTimer = null;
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

function runConvert() {
  errorMsg.value = '';
  if (!PlurimathClass) return;
  if (fromText.value.trim() === '') {
    toText.value = '';
    treeText.value = '';
    lastMathml = '';
    renderPreview();
    return;
  }

  loading.value = true;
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
    errorMsg.value = 'An error occurred while processing your input. Please try again or report this issue if it persists.';
  } finally {
    loading.value = false;
  }
}

function handleFromFormatChange() {
  const previous = prevFromFmt.value;
  prevFromFmt.value = fromFmt.value;
  if (!PlurimathClass || fromText.value.trim() === '') return;

  try {
    const pm = new PlurimathClass(fromText.value, previous);
    const targetMethod = fromFmt.value === 'unicode' ? 'toUnicodemath' : `to${capitalize(fromFmt.value)}`;
    fromText.value = pm[targetMethod]();
    runConvert();
  } catch (err) {
    console.error(err);
    errorMsg.value = 'Unable to convert input format.';
  }
}

function swapInputOutput() {
  const prevTo = toText.value;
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
  runConvert();
}

function scheduleConvert() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(runConvert, 500);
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
}

onMounted(async () => {
  applyQueryParams();
  try {
    const mod = await import(/* @vite-ignore */ '/javascript/plurimath.js');
    await mod.initialize();
    PlurimathClass = mod.default;
    toMathmlFn = mod.toMathml;
    runConvert();
  } catch (err) {
    console.error('Failed to load plurimath.js:', err);
    errorMsg.value = 'Failed to load Plurimath converter module.';
  }
});
</script>
