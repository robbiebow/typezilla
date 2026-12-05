import type { Translate } from '../../../lib/i18n';

export interface BugTimes {
  estimatedTime: number | null;
  remainingTime: number | null;
  actualTime: number | null;
}

/**
 * The API returns numeric time values only to members of the configured
 * time-tracking group (others get `null`), so the presence of a numeric
 * `actualTime` doubles as the membership flag for the UI.
 */
export function isTimeMember(bug: BugTimes): boolean {
  return typeof bug.actualTime === 'number';
}

/** Editable estimate inputs plus the read-only derived actual time, for the bug edit form. */
export function TimeTrackingFields({ t, bug }: { t: Translate; bug: BugTimes }) {
  const stored = (v: number | null) => (v == null ? '' : v.toFixed(2));
  return (
    <>
      <label>
        {t('bug.estimatedTime')}{' '}
        <input
          name="estimatedTime"
          type="number"
          step="0.25"
          min="0"
          defaultValue={stored(bug.estimatedTime)}
        />
      </label>
      <label>
        {t('bug.remainingTime')}{' '}
        <input
          name="remainingTime"
          type="number"
          step="0.25"
          min="0"
          defaultValue={stored(bug.remainingTime)}
        />
      </label>
      <label>
        {t('bug.actualTime')}{' '}
        <input
          name="actualTime"
          readOnly
          value={bug.actualTime == null ? '' : String(bug.actualTime)}
        />
      </label>
    </>
  );
}

/** Optional per-comment work-time input, for the add-comment form. */
export function TimeTrackingWorkInput({ t }: { t: Translate }) {
  return (
    <label>
      {t('bug.workTime')} <input name="workTime" type="number" step="0.25" min="0" />
    </label>
  );
}
