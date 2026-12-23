import { ref, nextTick } from 'vue';
import { DEMO_EXAMPLES, FORMAT_LABELS, describeError } from '../lib/demo.js';

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function ensureMathJax(onReady) {
  if (typeof document === 'undefined') return;
  if (document.getElementById('MathJax-script')) return;

  window.MathJax = {
    startup: {
      typeset: false,
      ready: () => {
        window.MathJax.startup.defaultReady();
        window.MathJax.startup.promise.then(onReady);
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

/**
 * The converter state shared by the home demo and the full demo: the source
 * and target notation, the formula text and conversion output, error
 * handling, the debounced input, the MathJax preview and loading the
 * TypeScript converter bundle.
 *
 * @param {object} [options]
 * @param {string} [options.initialTo] Initial output notation (`Asciimath`).
 * @param {number} [options.debounceMs] Input debounce (500 ms).
 * @param {() => boolean} [options.getMathjaxEnabled] Whether the preview
 *   typesets with MathJax (default true; false renders bare MathML).
 * @param {() => boolean} [options.getIntent] The `intent` argument passed to
 *   the converter's `to<Format>` writer (default false).
 * @param {(pm: object, helpers: { module: object | null }) => string} [options.renderMathml]
 *   The MathML shown in the preview (default `pm.toMathml()`).
 * @param {(() => void) | null} [options.afterConvert] Called after every
 *   conversion attempt (the full demo syncs the URL).
 * @param {((example: object) => void) | null} [options.onExample] Called
 *   before an example runs (the full demo resets its intent/inline toggles).
 */
export function useConverter(options = {}) {
  const {
    initialTo = 'Asciimath',
    debounceMs = 500,
    getMathjaxEnabled = () => true,
    getIntent = () => false,
    renderMathml = (pm) => pm.toMathml(),
    afterConvert = null,
    onExample = null,
  } = options;

  const examples = DEMO_EXAMPLES;
  const fromFmt = ref('asciimath');
  const prevFromFmt = ref('asciimath');
  const toFmt = ref(initialTo);
  const fromText = ref('sum_(i=1)^n i^3=((n(n+1))/2)^2');
  const toText = ref('');
  const treeText = ref('');
  const errorMsg = ref('');
  const loading = ref(false);
  const previewEl = ref(null);

  let PlurimathClass = null;
  let converterModule = null;
  let debounceTimer = null;
  let lastMathml = '';

  async function renderPreview() {
    await nextTick();
    const el = previewEl.value;
    if (!el) return;
    window.MathJax?.typesetClear?.([el]);
    el.innerHTML = lastMathml;
    if (!getMathjaxEnabled()) return;
    ensureMathJax(() => {
      if (getMathjaxEnabled()) renderPreview();
    });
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
      afterConvert?.();
      return;
    }

    try {
      const pm = new PlurimathClass(fromText.value, fromFmt.value);
      lastMathml = renderMathml(pm, { module: converterModule });
      toText.value = pm[`to${toFmt.value}`](getIntent());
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
    afterConvert?.();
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
      const targetMethod =
        fromFmt.value === 'unicode' ? 'toUnicodemath' : `to${capitalize(fromFmt.value)}`;
      fromText.value = pm[targetMethod]();
      runConvert();
    } catch (err) {
      console.error(err);
      errorMsg.value = `Could not convert the input to ${FORMAT_LABELS[fromFmt.value] ?? fromFmt.value}. ${describeError(err)}`;
      afterConvert?.();
    }
  }

  function scheduleConvert() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(runConvert, debounceMs);
  }

  function applyExample(example) {
    fromFmt.value = example.from;
    prevFromFmt.value = example.from;
    toFmt.value = example.to;
    fromText.value = example.formula;
    onExample?.(example);
    runConvert();
  }

  /** Loads the converter bundle; true when it is ready to convert. */
  async function loadConverter() {
    loading.value = true;
    try {
      const mod = await import(/* @vite-ignore */ '/javascript/plurimath.js');
      await mod.initialize();
      PlurimathClass = mod.default;
      converterModule = mod;
      return true;
    } catch (err) {
      console.error('Failed to load plurimath.js:', err);
      errorMsg.value = 'Failed to load the Plurimath converter module. Reload the page to try again.';
      return false;
    } finally {
      loading.value = false;
    }
  }

  return {
    examples,
    fromFmt,
    prevFromFmt,
    toFmt,
    fromText,
    toText,
    treeText,
    errorMsg,
    loading,
    previewEl,
    renderPreview,
    runConvert,
    handleFromFormatChange,
    scheduleConvert,
    applyExample,
    loadConverter,
  };
}
