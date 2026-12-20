<template>
  <form
    class="relative flex w-full flex-col gap-4 rounded-xl border border-gray-200 bg-white p-6 text-left dark:border-gray-800 dark:bg-gray-950"
    @submit.prevent="runConvert"
  >
    <div
      v-if="loading"
      class="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-white/60 dark:bg-gray-950/60"
      role="status"
      aria-live="polite"
    >
      <div
        class="h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-blue-700 dark:border-gray-800 dark:border-t-blue-400"
        aria-label="Loading converter"
      ></div>
    </div>

    <div id="flash-messages">
      <p
        v-if="errorMsg"
        id="error"
        role="alert"
        class="rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-700 dark:bg-red-950 dark:text-red-300"
      >
        {{ errorMsg }}
      </p>
    </div>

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

    <div class="grid gap-4 md:grid-cols-2">
      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-3 text-sm font-medium">
          <label for="fromfmt" class="shrink-0 text-gray-600 dark:text-gray-300">Input</label>
          <select
            id="fromfmt"
            v-model="fromFmt"
            class="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-1.5 dark:border-gray-700 dark:bg-gray-900"
            @change="handleFromFormatChange"
          >
            <option value="asciimath">AsciiMath</option>
            <option value="latex">LaTeX</option>
            <option value="unicode">UnicodeMath</option>
            <option value="mathml">MathML</option>
            <option value="omml">OMML</option>
            <option value="html">HTML</option>
            <option value="unitsml">UnitsML</option>
          </select>
        </div>
        <textarea
          id="from"
          v-model="fromText"
          rows="4"
          aria-label="Input formula"
          spellcheck="false"
          class="w-full rounded-lg border border-gray-300 bg-gray-50 p-3 font-mono text-sm dark:border-gray-700 dark:bg-gray-900"
          @input="scheduleConvert"
          @keydown.meta.enter.prevent="runConvert"
          @keydown.ctrl.enter.prevent="runConvert"
        ></textarea>
      </div>

      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-3 text-sm font-medium">
          <label for="tofmt" class="shrink-0 text-gray-600 dark:text-gray-300">Output</label>
          <select
            id="tofmt"
            v-model="toFmt"
            class="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-1.5 dark:border-gray-700 dark:bg-gray-900"
            @change="scheduleConvert"
          >
            <option value="Asciimath">AsciiMath</option>
            <option value="Latex">LaTeX</option>
            <option value="Unicodemath">UnicodeMath</option>
            <option value="Mathml">MathML</option>
            <option value="Omml">OMML</option>
            <option value="Html">HTML</option>
          </select>
          <button
            type="button"
            class="copy-btn shrink-0 disabled:cursor-not-allowed disabled:opacity-40"
            :data-copy="toText"
            :disabled="!toText"
            data-copy-target="output"
            aria-label="Copy the converted output"
          >
            <span data-copy-label>Copy</span>
          </button>
        </div>
        <textarea
          id="to"
          :value="toText"
          readonly
          rows="4"
          aria-label="Output formula"
          spellcheck="false"
          class="w-full rounded-lg border border-gray-300 bg-gray-50 p-3 font-mono text-sm dark:border-gray-700 dark:bg-gray-900"
        ></textarea>
      </div>
    </div>

    <div class="flex items-center gap-3 text-sm font-medium">
      <label for="mathmlEngine" class="shrink-0 text-gray-600 dark:text-gray-300">Rendering</label>
      <select
        id="mathmlEngine"
        v-model="engine"
        class="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-1.5 dark:border-gray-700 dark:bg-gray-900"
        @change="renderPreview"
      >
        <option value="mathjax">MathJax</option>
        <option value="mathml">Browser native</option>
      </select>
    </div>

    <div
      id="preview"
      ref="previewEl"
      aria-label="Rendered preview"
      :data-renderer="engine"
      class="min-h-[60px] overflow-x-auto rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-xl dark:border-gray-800 dark:bg-gray-900"
    ></div>

    <details class="rounded-lg border border-gray-200 dark:border-gray-800">
      <summary class="cursor-pointer px-3 py-2 text-sm font-medium text-gray-600 dark:text-gray-300">
        Rendering Tree
      </summary>
      <div class="border-t border-gray-200 p-3 dark:border-gray-800">
        <textarea
          id="math_tree"
          :value="treeText"
          wrap="off"
          readonly
          rows="6"
          aria-label="Rendering tree"
          spellcheck="false"
          class="w-full rounded-lg border border-gray-300 bg-gray-50 p-3 font-mono text-xs dark:border-gray-700 dark:bg-gray-900"
        ></textarea>
      </div>
    </details>

    <div class="flex items-center justify-end">
      <a
        id="open-full-demo"
        :href="demoLink"
        class="text-sm font-medium text-blue-700 hover:underline dark:text-blue-400"
      >
        Open in full demo &rarr;
      </a>
    </div>
  </form>
</template>

<script setup>
import { computed, ref, onMounted, nextTick } from 'vue';
import { DEMO_EXAMPLES, FORMAT_LABELS, describeError } from '../lib/demo.js';

const examples = DEMO_EXAMPLES;
const fromFmt = ref('asciimath');
const prevFromFmt = ref('asciimath');
const toFmt = ref('Asciimath');
const engine = ref('mathjax');
const fromText = ref('sum_(i=1)^n i^3=((n(n+1))/2)^2');
const toText = ref('');
const treeText = ref('');
const errorMsg = ref('');
const loading = ref(false);
const previewEl = ref(null);

let PlurimathClass = null;
let debounceTimer = null;
let lastMathml = '';

const demoLink = computed(() => {
  const params = new URLSearchParams();
  params.set('from', fromFmt.value);
  params.set('to', toFmt.value.toLowerCase());
  if (fromText.value.trim() !== '') params.set('formula', fromText.value);
  return `/demo/?${params.toString()}`;
});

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
          if (engine.value === 'mathjax') renderPreview();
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
  if (engine.value !== 'mathjax') return;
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

  try {
    const pm = new PlurimathClass(fromText.value, fromFmt.value);
    lastMathml = pm.toMathml();
    toText.value = pm[`to${toFmt.value}`](false);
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
  }
}

function applyExample(example) {
  fromFmt.value = example.from;
  prevFromFmt.value = example.from;
  toFmt.value = example.to;
  fromText.value = example.formula;
  runConvert();
}

function scheduleConvert() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(runConvert, 400);
}

onMounted(async () => {
  loading.value = true;
  try {
    const mod = await import(/* @vite-ignore */ '/javascript/plurimath.js');
    await mod.initialize();
    PlurimathClass = mod.default;
    runConvert();
  } catch (err) {
    console.error('Failed to load plurimath.js:', err);
    errorMsg.value = 'Failed to load the Plurimath converter module. Reload the page to try again.';
  } finally {
    loading.value = false;
  }
});
</script>
