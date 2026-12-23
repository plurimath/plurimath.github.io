<template>
  <form
    class="relative flex w-full flex-col gap-4 rounded-xl border border-gray-200 bg-white p-6 text-left dark:border-gray-800 dark:bg-gray-950"
    @submit.prevent="runConvert"
    @focusin.once="ensureConverter"
    @pointerdown.once="ensureConverter"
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

    <details class="rounded-lg border border-gray-200 dark:border-gray-800" @toggle="handleTreeToggle">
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
import { computed, ref } from 'vue';
import { useConverter } from '../composables/useConverter.js';

const engine = ref('mathjax');
const treeOpen = ref(false);

const {
  examples,
  fromFmt,
  toFmt,
  fromText,
  toText,
  treeText,
  errorMsg,
  loading,
  previewEl,
  renderPreview,
  runConvert,
  loadTree,
  handleFromFormatChange,
  scheduleConvert,
  applyExample,
  loadConverter,
} = useConverter({
  initialTo: 'Asciimath',
  debounceMs: 400,
  getMathjaxEnabled: () => engine.value === 'mathjax',
  onMathjaxUnavailable: () => {
    engine.value = 'mathml';
  },
  // The tree dump pulls every renderer; load it only when the panel opens.
  wantTree: () => treeOpen.value,
});

const demoLink = computed(() => {
  const params = new URLSearchParams();
  params.set('from', fromFmt.value);
  params.set('to', toFmt.value.toLowerCase());
  if (fromText.value.trim() !== '') params.set('formula', fromText.value);
  return `/demo/?${params.toString()}`;
});

// The converter bundle is split per notation and the first notation chunks
// are megabytes: load it on the first interaction with the demo rather than
// on mount.
let converterRequested = false;
function ensureConverter() {
  if (converterRequested) return loadConverter();
  converterRequested = true;
  return loadConverter().then((ok) => {
    if (ok) runConvert();
    return ok;
  });
}

function handleTreeToggle(event) {
  treeOpen.value = event.target.open;
  if (treeOpen.value) {
    ensureConverter();
    loadTree();
  }
}
</script>
