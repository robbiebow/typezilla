/**
 * Contract (M4 Wave C task 18): `whineFromForm(form)` in `apps/web/src/lib/whines.ts`
 * builds the POST /rest/whine create payload from the `/whines` form (decision 16 —
 * the page reuses the saved-searches server-action pattern, so the tested unit is the
 * pure form helper, like `customFieldsFromForm`):
 *
 * - `savedSearchId`: the parsed `savedSearchId` select value.
 * - `recipients`: the `recipients` textarea split on commas and whitespace
 *   (spaces, tabs, newlines), trimmed, empty entries dropped.
 * - `cadence`: `'daily'` or `'weekly'`.
 * - `dayOfWeek`: the parsed `dayOfWeek` value when the cadence is weekly, `null` for
 *   daily (dayOfWeek is required iff weekly — decision 9).
 * - `hourUtc`: the parsed `hourUtc` value; the documented default of 9 when the
 *   field is empty.
 */
import { describe, expect, it } from 'vitest';
import { whineFromForm } from '../src/lib/whines';

const form = (entries: Record<string, string>) => {
  const fd = new FormData();
  for (const [name, value] of Object.entries(entries)) fd.append(name, value);
  return fd;
};

describe('whineFromForm', () => {
  it('builds the daily create payload with dayOfWeek null and the default hourUtc', () => {
    expect(
      whineFromForm(form({ savedSearchId: '3', recipients: 'user@example.com', cadence: 'daily' })),
    ).toEqual({
      savedSearchId: 3,
      recipients: ['user@example.com'],
      cadence: 'daily',
      dayOfWeek: null,
      hourUtc: 9,
    });
  });

  it('builds the weekly create payload with dayOfWeek and hourUtc from the form', () => {
    expect(
      whineFromForm(
        form({
          savedSearchId: '5',
          recipients: 'user@example.com',
          cadence: 'weekly',
          dayOfWeek: '1',
          hourUtc: '17',
        }),
      ),
    ).toEqual({
      savedSearchId: 5,
      recipients: ['user@example.com'],
      cadence: 'weekly',
      dayOfWeek: 1,
      hourUtc: 17,
    });
  });

  it('splits recipients on commas and whitespace and trims them', () => {
    expect(
      whineFromForm(
        form({
          savedSearchId: '1',
          recipients: 'a@example.com, b@example.com\nc@example.com\td@example.com',
          cadence: 'daily',
        }),
      ).recipients,
    ).toEqual(['a@example.com', 'b@example.com', 'c@example.com', 'd@example.com']);
  });

  it('drops empty recipient entries', () => {
    expect(
      whineFromForm(
        form({
          savedSearchId: '1',
          recipients: 'a@example.com,,  ,b@example.com',
          cadence: 'daily',
        }),
      ).recipients,
    ).toEqual(['a@example.com', 'b@example.com']);
  });

  it('keeps hourUtc 0 as 0 rather than the default', () => {
    expect(
      whineFromForm(
        form({ savedSearchId: '1', recipients: 'a@example.com', cadence: 'daily', hourUtc: '0' }),
      ).hourUtc,
    ).toBe(0);
  });

  it('ignores a dayOfWeek value when the cadence is daily', () => {
    expect(
      whineFromForm(
        form({ savedSearchId: '1', recipients: 'a@example.com', cadence: 'daily', dayOfWeek: '3' }),
      ).dayOfWeek,
    ).toBeNull();
  });
});
