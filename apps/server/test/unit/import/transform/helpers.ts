/**
 * Warning convention for ALL import transforms: a transform that can warn takes a trailing
 * `warn: (w: ImportWarning) => void` argument (ReportBuilder#warn fits). Transforms return plain
 * values and never throw on bad source data. Scalar transforms take a `{ entity, sourceId }`
 * context just before `warn`. `warn` is optional, so callers that don't care can omit it.
 */
export interface Warning {
  code: string;
  entity: string;
  sourceId: number;
  message: string;
}

export function collectWarnings(): { warnings: Warning[]; warn: (w: Warning) => void } {
  const warnings: Warning[] = [];
  return { warnings, warn: (w) => warnings.push(w) };
}
