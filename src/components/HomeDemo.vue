<template>
  <form class="pm-demo-form" @submit.prevent>
    <h2>Live Demo</h2>
    <div id="flash-messages">
      <p v-if="errorMsg" id="error" role="alert" class="pm-error">
        {{ errorMsg }}
      </p>
    </div>

    <div class="pm-row">
      <label for="fromfmt">Input</label>
      <select id="fromfmt" v-model="fromFmt" @change="scheduleConvert">
        <option value="asciimath">AsciiMath</option>
        <option value="omml">OMML</option>
        <option value="html">HTML</option>
        <option value="mathml">MathML</option>
        <option value="latex">LaTeX</option>
      </select>
    </div>

    <textarea
      id="from"
      v-model="fromText"
      rows="4"
      aria-label="Input formula"
      @input="scheduleConvert"
    ></textarea>

    <div id="renderer" class="pm-row">
      <label for="mathmlEngine">Rendering</label>
      <select id="mathmlEngine" v-model="engine" @change="renderPreview">
        <option value="mathjax">MathJax</option>
        <option value="mathml">Browser native</option>
      </select>
    </div>

    <div id="preview" ref="previewEl" :data-renderer="engine"></div>

    <div class="pm-row">
      <label for="tofmt">Output</label>
      <select id="tofmt" v-model="toFmt" @change="scheduleConvert">
        <option value="Asciimath">AsciiMath</option>
        <option value="Omml">OMML</option>
        <option value="Html">HTML</option>
        <option value="Mathml">MathML</option>
        <option value="Latex">LaTeX</option>
      </select>
    </div>

    <textarea id="to" :value="toText" readonly rows="4" aria-label="Output formula"></textarea>

    <label for="math_tree">Rendering Tree</label>
    <textarea id="math_tree" :value="treeText" wrap="off" readonly rows="6"></textarea>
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

<style scoped>
.pm-demo-form {
  display: flex;
  width: 100%;
  flex-direction: column;
  row-gap: 0.9rem;
  padding: 1.25rem;
  background-color: var(--pm-surface);
  color: var(--pm-text);
  border-radius: 0.5rem;
  box-shadow: var(--pm-card-shadow);
}
.pm-demo-form h2 {
  margin: 0;
  font-size: 1.4rem;
  font-weight: 700;
}
.pm-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.pm-row select {
  flex: 1;
  padding: 0.45rem 0.6rem;
  border: 1px solid var(--pm-border);
  border-radius: 0.375rem;
  background-color: var(--pm-surface);
  color: var(--pm-text);
}
textarea {
  width: 100%;
  min-height: 110px;
  padding: 0.75rem;
  font-size: 1.1rem;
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
  font-size: 1.35rem;
  padding: 1rem;
  border: 1px solid var(--pm-border);
  border-radius: 0.375rem;
  min-height: 60px;
  overflow-x: auto;
}
.pm-error {
  color: #dc2626;
  margin: 0;
  font-weight: 600;
}
</style>
