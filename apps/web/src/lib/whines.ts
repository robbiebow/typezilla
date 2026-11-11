/**
 * The `/whines` create payload (M4 Wave C, task 18): a pure form helper like
 * `customFieldsFromForm`, so the server-action wrapper stays trivial.
 */
export interface WhineCreatePayload {
  savedSearchId: number;
  recipients: string[];
  cadence: 'daily' | 'weekly';
  /** ISO day 1=Mon … 7=Sun; null for a daily whine (required iff weekly). */
  dayOfWeek: number | null;
  /** Send hour, UTC; defaults to 9 when the field is empty. */
  hourUtc: number;
}

export function whineFromForm(form: FormData): WhineCreatePayload {
  const cadence = String(form.get('cadence') ?? '') === 'weekly' ? 'weekly' : 'daily';
  const day = String(form.get('dayOfWeek') ?? '').trim();
  const hour = String(form.get('hourUtc') ?? '').trim();
  return {
    savedSearchId: Number(form.get('savedSearchId')),
    recipients: String(form.get('recipients') ?? '')
      .split(/[,\s]+/)
      .filter(Boolean),
    cadence,
    dayOfWeek: cadence === 'weekly' && day !== '' ? Number(day) : null,
    hourUtc: hour === '' ? 9 : Number(hour),
  };
}
