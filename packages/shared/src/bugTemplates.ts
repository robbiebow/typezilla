import { t } from './i18n/t';

/**
 * Bug description formatting for bug creation.
 *
 * `default` keeps the supplied description byte-for-byte (Bugzilla compatibility).
 * `guided` renders the guided-entry sections as plain text with stable
 * Bugzilla-style labels, omitting sections whose value is empty or still the
 * untouched form placeholder in the caller's locale.
 */

/** Guided-entry sections in output order: [input key, description label]. */
const GUIDED_SECTIONS = [
  ['stepsToReproduce', 'Steps to reproduce:'],
  ['actualResults', 'Actual results:'],
  ['expectedResults', 'Expected results:'],
  ['additionalInformation', 'Additional information:'],
] as const;

/**
 * Catalog key of the untouched form placeholder for each guided section.
 * Sections without a pre-filled placeholder are absent: their values are
 * meaningful whenever non-blank.
 */
const GUIDED_PLACEHOLDER_KEYS: Partial<Record<(typeof GUIDED_SECTIONS)[number][0], string>> = {
  actualResults: 'bugForm.actualResultsPlaceholder',
  expectedResults: 'bugForm.expectedResultsPlaceholder',
};

/**
 * Input for {@link formatBugDescription}. `format` is intentionally a plain
 * string: unknown values must be representable so the function can reject
 * them at runtime instead of silently picking a formatter.
 */
export interface BugDescriptionInput {
  /** 'default' or 'guided'; anything else throws. */
  format: string;
  description?: string;
  stepsToReproduce?: string;
  actualResults?: string;
  expectedResults?: string;
  additionalInformation?: string;
}

/**
 * A guided value that must be omitted: absent, blank, or still the untouched
 * placeholder the form pre-filled in the caller's locale. The placeholder
 * string is read from the catalog at call time, never stored per locale.
 */
function meaningful(
  value: string | undefined,
  placeholderKey: string | undefined,
  locale: string,
): string | null {
  if (value === undefined) return null;
  const trimmed = value.trim();
  if (trimmed === '') return null;
  if (placeholderKey !== undefined && trimmed === t(placeholderKey, undefined, locale)) return null;
  return value;
}

/**
 * Renders the first-comment description for a bug create request.
 * `locale` is the actor's UI locale: it decides which untouched form
 * placeholders are omitted from a guided description.
 * Throws for an unknown format instead of silently picking a formatter.
 */
export function formatBugDescription(input: BugDescriptionInput, locale: string = 'en'): string {
  if (input.format === 'default') return input.description ?? '';
  if (input.format === 'guided') {
    const parts: string[] = [];
    for (const [key, label] of GUIDED_SECTIONS) {
      const value = meaningful(input[key], GUIDED_PLACEHOLDER_KEYS[key], locale);
      if (value !== null) parts.push(`${label}\n${value}`);
    }
    return parts.join('\n\n');
  }
  throw new Error('unknown bug description format');
}
