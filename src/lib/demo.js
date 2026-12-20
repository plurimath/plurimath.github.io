export const DEMO_EXAMPLES = [
  {
    label: 'Sum of cubes',
    from: 'asciimath',
    to: 'Mathml',
    formula: 'sum_(i=1)^n i^3=((n(n+1))/2)^2',
  },
  {
    label: 'Quadratic formula',
    from: 'latex',
    to: 'Mathml',
    formula: '\\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
  },
  {
    label: 'Definite integral',
    from: 'asciimath',
    to: 'Latex',
    formula: 'int_0^1 x^2 dx',
  },
  {
    label: 'Matrix',
    from: 'asciimath',
    to: 'Mathml',
    formula: '[[a, b], [c, d]]',
  },
  {
    label: 'Inline units',
    from: 'asciimath',
    to: 'Mathml',
    formula: '9.8 "unitsml(m*s^-2)"',
  },
  {
    label: 'UnitsML unit',
    from: 'unitsml',
    to: 'Mathml',
    formula: 'kg*m*s^-2',
  },
];

export const FORMAT_LABELS = {
  asciimath: 'AsciiMath',
  latex: 'LaTeX',
  unicode: 'UnicodeMath',
  mathml: 'MathML',
  omml: 'OMML',
  html: 'HTML',
  unitsml: 'UnitsML',
};

export function describeError(error) {
  const message = error && typeof error === 'object' && 'message' in error
    ? String(error.message)
    : String(error ?? '');
  const trimmed = message.trim();
  if (!trimmed) {
    return 'Unable to convert this input. Check the formula and selected input format.';
  }
  return trimmed.length > 500 ? `${trimmed.slice(0, 500)}…` : trimmed;
}

export async function copyText(text) {
  if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fall through to the selection-based fallback
    }
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}
