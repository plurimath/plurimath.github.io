/** The core notations every function page renders examples in. */
export const CORE_NOTATIONS = ['asciimath', 'latex', 'mathml', 'omml', 'unicodemath'] as const;

const COUNT_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

/** The English count of CORE_NOTATIONS (e.g. "five"), for the copy. */
export const CORE_NOTATION_COUNT_WORD = COUNT_WORDS[CORE_NOTATIONS.length] ?? String(CORE_NOTATIONS.length);
