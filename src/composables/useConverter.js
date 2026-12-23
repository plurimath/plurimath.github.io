import { nextTick, ref } from 'vue';
import { DEMO_EXAMPLES, FORMAT_LABELS, describeError } from '../lib/demo.js';
import { CONVERTER_ENTRY } from '../generated/converter-manifest.js';

// Served from this site (copied at build time by scripts/copy-mathjax.mjs):
// the demo claims nothing leaves the browser, so no CDN request.
const MATHJAX_URL = '/mathjax/es5/tex-mml-chtml.js';

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function ensureMathJax(onReady, onError) {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('MathJax-script');
  if (existing) {
    if (existing.dataset.failed === 'true') onError();
    return;
  }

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
  script.src = MATHJAX_URL;
  script.async = true;
  script.addEventListener('error', () => {
    script.dataset.failed = 'true';
    onError();
  });
  document.head.appendChild(script);
}

/**
 * The converter state shared by the home demo and the full demo: the source
 * and target notation, the formula text and conversion output, error
 * handling, the debounced input, the MathJax preview and loading the split
 * TypeScript converter bundle.
 *
 * Conversion is async: the converter entry is split per notation and each
 * notation module is loaded on first use. Callers trigger loading with
 * `loadConverter()` (the homepage does so on the first interaction; the full
 * demo on mount).
 *
 * @param {object} [options]
 * @param {string} [options.initialTo] Initial output notation (`Asciimath`).
 * @param {number} [options.debounceMs] Input debounce (500 ms).
 * @param {() => boolean} [options.getMathjaxEnabled] Whether the preview
 *   typesets with MathJax (default true; false renders bare MathML).
 * @param {() => boolean} [options.getIntent] The `intent` argument passed to
 *   the converter's `toMathml` writer (default false).
 * @param {(tree: object, converter: object) => string | Promise<string>} [options.renderMathml]
 *   The MathML shown in the preview (default `converter.renderMathml(tree)`).
 * @param {() => boolean} [options.wantTree] Whether conversions fill the
 *   rendering tree (default true). The tree dump pulls every renderer, so the
 *   homepage computes it only while the tree panel is open.
 * @param {(() => void) | null} [options.afterConvert] Called after every
 *   conversion attempt (the full demo syncs the URL).
 * @param {((example: object) => void) | null} [options.onExample] Called
 *   before an example runs (the full demo resets its intent/inline toggles).
 * @param {(() => void) | null} [options.onMathjaxUnavailable] Called when the
 *   MathJax script fails to load (the demos then pick browser-native MathML).
 */
export function useConverter(options = {}) {
  const {
    initialTo = 'Asciimath',
    debounceMs = 500,
    getMathjaxEnabled = () => true,
    getIntent = () => false,
    renderMathml = (tree, converter) => converter.renderMathml(tree),
    wantTree = () => true,
    afterConvert = null,
    onExample = null,
    onMathjaxUnavailable = null,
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

  let converter = null;
  let loadPromise = null;
  let debounceTimer = null;
  let lastMathml = '';
  let lastTree = null;
  let convertSeq = 0;

  // The spinner only shows when work takes more than a moment, so fast
  // conversions do not flash the overlay.
  let pending = 0;
  let loadingTimer = null;
  function beginWork() {
    pending += 1;
    if (loadingTimer === null && !loading.value) {
      loadingTimer = setTimeout(() => {
        loadingTimer = null;
        loading.value = pending > 0;
      }, 150);
    }
  }
  function endWork() {
    pending = Math.max(0, pending - 1);
    if (pending === 0) {
      if (loadingTimer !== null) {
        clearTimeout(loadingTimer);
        loadingTimer = null;
      }
      loading.value = false;
    }
  }

  async function renderPreview() {
    await nextTick();
    const el = previewEl.value;
    if (!el) return;
    window.MathJax?.typesetClear?.([el]);
    el.innerHTML = lastMathml;
    if (!getMathjaxEnabled()) return;
    ensureMathJax(
      () => {
        if (getMathjaxEnabled()) renderPreview();
      },
      () => {
        // The MathJax script failed: the preview already holds bare <math>,
        // which browsers render natively; let the demo switch its toggle.
        if (getMathjaxEnabled()) onMathjaxUnavailable?.();
      },
    );
    if (window.MathJax?.typesetPromise) {
      try {
        await window.MathJax.typesetPromise([el]);
      } catch (err) {
        console.error(err);
      }
    }
  }

  function displayFormat() {
    return toFmt.value === 'Html' ? 'mathml' : toFmt.value.toLowerCase();
  }

  async function runConvert() {
    if (!converter) return;
    errorMsg.value = '';
    if (fromText.value.trim() === '') {
      convertSeq += 1;
      lastTree = null;
      toText.value = '';
      treeText.value = '';
      lastMathml = '';
      renderPreview();
      afterConvert?.();
      return;
    }

    const seq = ++convertSeq;
    beginWork();
    try {
      const tree = await converter.parseFormula(fromText.value, fromFmt.value);
      if (seq !== convertSeq) return;
      const mathml = await renderMathml(tree, converter);
      if (seq !== convertSeq) return;
      const output = await converter.renderFormula(tree, toFmt.value, getIntent());
      if (seq !== convertSeq) return;
      lastTree = tree;
      lastMathml = mathml;
      toText.value = output;
      renderPreview();
      afterConvert?.();
      if (wantTree()) {
        const dump = await converter.treeDump(tree, displayFormat());
        if (seq !== convertSeq) return;
        treeText.value = dump;
      }
    } catch (err) {
      if (seq !== convertSeq) return;
      console.error(err);
      lastTree = null;
      toText.value = '';
      treeText.value = '';
      lastMathml = '';
      renderPreview();
      errorMsg.value = describeError(err);
      afterConvert?.();
    } finally {
      endWork();
    }
  }

  async function loadTree() {
    if (!converter || !lastTree) return;
    const seq = convertSeq;
    try {
      const dump = await converter.treeDump(lastTree, displayFormat());
      if (seq === convertSeq && lastTree) treeText.value = dump;
    } catch (err) {
      console.error(err);
    }
  }

  async function handleFromFormatChange() {
    const previous = prevFromFmt.value;
    prevFromFmt.value = fromFmt.value;
    if (fromText.value.trim() === '') {
      runConvert();
      return;
    }
    if (!converter && !(await loadConverter())) return;
    if (fromFmt.value === 'unitsml') {
      runConvert();
      return;
    }

    beginWork();
    try {
      const tree = await converter.parseFormula(fromText.value, previous);
      const target = fromFmt.value === 'unicode' ? 'Unicodemath' : capitalize(fromFmt.value);
      fromText.value = await converter.renderFormula(tree, target);
      runConvert();
    } catch (err) {
      console.error(err);
      errorMsg.value = `Could not convert the input to ${FORMAT_LABELS[fromFmt.value] ?? fromFmt.value}. ${describeError(err)}`;
      afterConvert?.();
    } finally {
      endWork();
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
  function loadConverter() {
    if (converter) return Promise.resolve(true);
    if (!loadPromise) {
      loadPromise = (async () => {
        beginWork();
        try {
          const mod = await import(/* @vite-ignore */ CONVERTER_ENTRY);
          await mod.initialize();
          converter = mod;
          return true;
        } catch (err) {
          console.error('Failed to load the Plurimath converter:', err);
          errorMsg.value = 'Failed to load the Plurimath converter module. Reload the page to try again.';
          loadPromise = null;
          return false;
        } finally {
          endWork();
        }
      })();
    }
    return loadPromise;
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
    loadTree,
    handleFromFormatChange,
    scheduleConvert,
    applyExample,
    loadConverter,
  };
}
