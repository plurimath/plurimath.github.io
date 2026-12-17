<template>
  <form
    class="flex w-full flex-col gap-4 rounded-xl border border-gray-200 bg-white p-6 text-left dark:border-gray-800 dark:bg-gray-950"
    @submit.prevent
  >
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

    <div class="grid gap-4 md:grid-cols-2">
      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-3 text-sm font-medium">
          <label for="fromfmt" class="shrink-0 text-gray-600 dark:text-gray-300">Input</label>
          <select
            id="fromfmt"
            v-model="fromFmt"
            class="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-1.5 dark:border-gray-700 dark:bg-gray-900"
            @change="scheduleConvert"
          >
            <option value="asciimath">AsciiMath</option>
            <option value="latex">LaTeX</option>
            <option value="unicode">UnicodeMath</option>
            <option value="mathml">MathML</option>
            <option value="omml">OMML</option>
            <option value="html">HTML</option>
          </select>
        </div>
        <textarea
          id="from"
          v-model="fromText"
          rows="4"
          aria-label="Input formula"
          class="w-full rounded-lg border border-gray-300 bg-gray-50 p-3 font-mono text-sm dark:border-gray-700 dark:bg-gray-900"
          @input="scheduleConvert"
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
        </div>
        <textarea
          id="to"
          :value="toText"
          readonly
          rows="4"
          aria-label="Output formula"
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
          class="w-full rounded-lg border border-gray-300 bg-gray-50 p-3 font-mono text-xs dark:border-gray-700 dark:bg-gray-900"
        ></textarea>
      </div>
    </details>
  </form>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue';

const fromFmt = ref('asciimath');
const toFmt = ref('Asciimath');
const engine = ref('mathjax');
const fromText = ref('sum_(i=1)^n i^3=((n(n+1))/2)^2');
const toText = ref('');
const treeText = ref('');
const errorMsg = ref('');
const previewEl = ref(null);

let PlurimathClass = null;
let debounceTimer = null;
let lastMathml = '';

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
    errorMsg.value = 'Unable to convert this input. Check the formula and selected input format.';
  }
}

function scheduleConvert() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(runConvert, 400);
}

onMounted(async () => {
  try {
    const mod = await import(/* @vite-ignore */ '/javascript/plurimath.js');
    await mod.initialize();
    PlurimathClass = mod.default;
    runConvert();
  } catch (err) {
    console.error('Failed to load plurimath.js:', err);
    errorMsg.value = 'Failed to load Plurimath converter module.';
  }
});
</script>
