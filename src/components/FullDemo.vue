<template>
  <div class="demo-wrapper">
    <div v-if="loading" class="demo-overlay">
      <div class="demo-loader" aria-label="Converting"></div>
    </div>

    <div v-if="errorMsg" id="flash-messages" role="alert" class="demo-flash">
      {{ errorMsg }}
    </div>

    <form class="demo-form" @submit.prevent>
      <h2>Live Demo</h2>
      <div class="io-section">
        <div class="io-col">
          <div class="io-header">
            <label for="fromfmt">Input</label>
            <select id="fromfmt" v-model="fromFmt" @change="handleFromFormatChange">
              <option value="asciimath">Asciimath</option>
              <option value="omml">Omml</option>
              <option value="html">Html</option>
              <option value="mathml">Mathml</option>
              <option value="latex">Latex</option>
              <option value="unicode">UnicodeMath</option>
            </select>
          </div>
          <textarea
            id="from"
            v-model="fromText"
            rows="6"
            placeholder="Enter a formula..."
            @input="scheduleConvert"
          ></textarea>
        </div>

        <div class="io-options">
          <button
            id="swap-button"
            type="button"
            class="swap-btn"
            @click="swapInputOutput"
          >
            <span class="swap-icon" aria-hidden="true">&#x21c4;</span>
            <span>Swap</span>
          </button>

          <label class="toggle-group">
            <input id="engine-toggle" v-model="useMathJax" type="checkbox" class="sr-only" @change="renderPreview" />
            <span class="toggle-track"></span>
            <span id="toggle-state">{{ useMathJax ? 'MathJax' : 'Browser native' }}</span>
          </label>

          <label class="toggle-group">
            <input id="inline-toggle" v-model="isInline" type="checkbox" class="sr-only" @change="runConvert" />
            <span class="toggle-track"></span>
            <span id="inline-state">{{ isInline ? 'Inline' : 'Block' }}</span>
          </label>
        </div>

        <div class="io-col">
          <div class="io-header">
            <label for="tofmt">Output</label>
            <select id="tofmt" v-model="toFmt" @change="scheduleConvert">
              <option value="Asciimath">Asciimath</option>
              <option value="Omml">Omml</option>
              <option value="Html">Html</option>
              <option value="Mathml">Mathml</option>
              <option value="Latex">Latex</option>
              <option value="Unicodemath">UnicodeMath</option>
            </select>
            <label v-if="toFmt === 'Mathml'" class="intent-check">
              <input id="display-intent" v-model="displayIntent" type="checkbox" @change="runConvert" />
              <span>Display Intent</span>
            </label>
          </div>
          <textarea id="to" :value="toText" readonly rows="6"></textarea>
        </div>
      </div>

      <div id="preview" ref="previewEl" :data-renderer="useMathJax ? 'mathjax' : 'mathml'"></div>

      <label for="math_tree">Rendering Tree</label>
      <textarea id="math_tree" :value="treeText" wrap="off" readonly rows="8"></textarea>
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

onMounted(async () => {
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

<style scoped>
.demo-wrapper {
  position: relative;
}
.demo-form {
  display: flex;
  flex-direction: column;
  row-gap: 1rem;
  padding: 1.5rem;
  background-color: var(--pm-surface);
  color: var(--pm-text);
  border: 1px solid var(--pm-border);
  border-radius: 0.65rem;
  box-shadow: var(--pm-card-shadow);
}
.demo-form h2 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
}
.io-section {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 1rem;
  align-items: start;
}
@media (max-width: 820px) {
  .io-section {
    grid-template-columns: 1fr;
  }
}
.io-col {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.io-header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.io-header select {
  padding: 0.4rem 0.6rem;
  border: 1px solid var(--pm-border);
  border-radius: 0.375rem;
  background-color: var(--pm-surface);
  color: var(--pm-text);
}
.io-options {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding-top: 2rem;
}
.swap-btn {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  background: transparent;
  border: 1px solid var(--pm-border);
  border-radius: 0.5rem;
  padding: 0.5rem 0.9rem;
  color: #6e31ed;
  font-weight: 600;
  cursor: pointer;
}
.swap-icon {
  font-size: 1.5rem;
  line-height: 1;
}
.toggle-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.88rem;
}
.toggle-track {
  position: relative;
  display: inline-block;
  width: 50px;
  height: 26px;
  background-color: hsl(0, 0%, 80%);
  border-radius: 25px;
  transition: background-color 0.2s ease;
}
.toggle-track::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 22px;
  height: 22px;
  background-color: #fff;
  border-radius: 50%;
  transition: transform 0.2s ease;
}
input:checked + .toggle-track {
  background-color: #6e31ed;
}
input:checked + .toggle-track::after {
  transform: translateX(24px);
}
.intent-check {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.9rem;
}
textarea {
  width: 100%;
  min-height: 140px;
  padding: 0.75rem;
  font-size: 1.05rem;
  border: 1px solid var(--pm-border);
  border-radius: 0.375rem;
  background-color: var(--pm-surface-code);
  color: var(--pm-text);
}
#math_tree {
  font-size: 0.85rem;
  font-family: var(--font-mono);
}
#preview {
  font-size: 1.4rem;
  padding: 1rem;
  border: 1px solid var(--pm-border);
  border-radius: 0.375rem;
  min-height: 70px;
  overflow-x: auto;
}
.demo-flash {
  margin-bottom: 1rem;
  padding: 0.75rem 1rem;
  border-radius: 0.5rem;
  background-color: #dc2626;
  color: #ffffff;
}
.demo-overlay {
  position: fixed;
  inset: 0;
  background: rgba(255, 255, 255, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 40;
}
.demo-loader {
  width: 44px;
  height: 44px;
  border: 5px solid #e5e7eb;
  border-top-color: #345ced;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
