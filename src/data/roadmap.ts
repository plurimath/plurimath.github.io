/**
 * The 2027 roadmap issues in plurimath/plurimath. Every roadmap item on
 * the site links to one of these so a reader can check the current state.
 * See plurimath/plurimath#844 for the umbrella research issue.
 */
export interface RoadmapItem {
  key: string;
  issue: number;
  url: string;
  title: string;
  summary: string;
}

const issueUrl = (issue: number) => `https://github.com/plurimath/plurimath/issues/${issue}`;

export const roadmap = {
  accessibility: {
    key: 'accessibility',
    issue: 838,
    url: issueUrl(838),
    title: 'Accessibility pipeline — MathML intent, MathCAT speech/braille, WCAG 2.2 AA',
    summary:
      'MathML intent output, a bridge to MathCAT speech and braille, and a WCAG 2.2 AA path.',
  },
  llm: {
    key: 'llm',
    issue: 839,
    url: issueUrl(839),
    title:
      'LLM/agent host-compiled math contract — deterministic validate/normalize/compile',
    summary:
      'A deterministic validate/normalize/compile API with structured diagnostics and token-efficient inputs for agent pipelines.',
  },
  mathml: {
    key: 'mathml',
    issue: 840,
    url: issueUrl(840),
    title:
      'MathML Core/4 and legacy MathML — intent, Core-safe output, browser and Word qualification',
    summary:
      'MathML Core-safe output, MathML 4 intent, and browser/Word qualification for legacy constructs.',
  },
  omml: {
    key: 'omml',
    issue: 841,
    url: issueUrl(841),
    title:
      'OMML/Word fidelity and performance — spacing, namespaces, round-trip corpus, writer speed',
    summary:
      'Per-symbol spacing, namespaces, a Word round-trip corpus, and a faster OMML writer.',
  },
  units: {
    key: 'units',
    issue: 842,
    url: issueUrl(842),
    title:
      'Units and quantities — finish SI Brochure rules, UnitsML 2.0/ISQ-SMART alignment, UCUM interoperability',
    summary:
      'SI Brochure composition rules, UnitsML 2.0/ISQ-SMART alignment, and UCUM interoperability with dual naming.',
  },
  performance: {
    key: 'performance',
    issue: 843,
    url: issueUrl(843),
    title:
      'Performance, no-panic safety, distribution and public conformance proof',
    summary:
      'Cold-start and throughput work across runtimes, no-panic guarantees, and public conformance dashboards.',
  },
  research: {
    key: 'research',
    issue: 844,
    url: issueUrl(844),
    title: '2027 roadmap: industry research, USP and tracks to lead math/units conversion',
    summary:
      'The industry research and positioning that the roadmap issues implement.',
  },
  siBrochure: {
    key: 'si-brochure',
    issue: 644,
    url: issueUrl(644),
    title: 'SI Brochure value/unit composition rules',
    summary:
      'Value and unit composition rules from the SI Brochure, tracked in plurimath/plurimath#644.',
  },
} as const satisfies Record<string, RoadmapItem>;

export const roadmapItems: RoadmapItem[] = [
  roadmap.accessibility,
  roadmap.llm,
  roadmap.mathml,
  roadmap.omml,
  roadmap.units,
  roadmap.performance,
];
