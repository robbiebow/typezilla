import { parseArgs } from 'node:util';

export const SOURCE_CHARSETS = ['utf8mb4', 'latin1', 'latin1-utf8-bytes'] as const;
export type SourceCharset = (typeof SOURCE_CHARSETS)[number];

export interface ImportOptions {
  source: string;
  fromXml: boolean;
  dryRun: boolean;
  report?: string;
  /** Path to Bugzilla's `data/params` (JSON); parameters import only when given. */
  paramsFile?: string;
  sourceCharset: SourceCharset;
  insiderGroup: string;
  allowUnmappedBugGroups: boolean;
  batchSize: number;
  maxAttachmentMb: number;
}

function positiveInt(name: string, raw: string | undefined, fallback: number): number {
  if (raw === undefined) return fallback;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1)
    throw new Error(`--${name} must be a positive integer, got "${raw}"`);
  return n;
}

export function parseImportArgs(argv: string[]): ImportOptions {
  const { values } = parseArgs({
    args: argv,
    strict: true,
    options: {
      source: { type: 'string' },
      'from-xml': { type: 'boolean' },
      'dry-run': { type: 'boolean' },
      report: { type: 'string' },
      'params-file': { type: 'string' },
      'source-charset': { type: 'string' },
      'insider-group': { type: 'string' },
      'allow-unmapped-bug-groups': { type: 'boolean' },
      'batch-size': { type: 'string' },
      'max-attachment-mb': { type: 'string' },
    },
  });
  if (!values.source) throw new Error('--source is required');
  const charset = values['source-charset'] ?? 'utf8mb4';
  if (!(SOURCE_CHARSETS as readonly string[]).includes(charset)) {
    throw new Error(
      `--source-charset must be one of ${SOURCE_CHARSETS.join(', ')}, got "${charset}"`,
    );
  }
  return {
    source: values.source,
    fromXml: values['from-xml'] ?? false,
    dryRun: values['dry-run'] ?? false,
    report: values.report,
    paramsFile: values['params-file'],
    sourceCharset: charset as SourceCharset,
    insiderGroup: values['insider-group'] ?? 'insidergroup',
    allowUnmappedBugGroups: values['allow-unmapped-bug-groups'] ?? false,
    batchSize: positiveInt('batch-size', values['batch-size'], 500),
    maxAttachmentMb: positiveInt('max-attachment-mb', values['max-attachment-mb'], 64),
  };
}
