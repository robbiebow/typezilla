import type { Catalog } from './catalog';
import type { Locale } from './locales';

/**
 * Mail strings (bugmail + whine). Kept in their own catalog so `catalog.ts`
 * (UI strings) stays owned elsewhere; `t.ts` merges both. The `en` strings are
 * the source catalog and reproduce the pre-localization mail wording exactly.
 */
export const mailEn: Catalog = {
  'mail.bugmail.subject': '[Bug {bugId}] {summary} ({event})',
  'mail.bugmail.digestSubject': 'Bug digest ({updates})',
  'mail.bugmail.digestUpdate': 'update',
  'mail.bugmail.digestUpdates': 'updates',
  'mail.bugmail.changeLine': '{field}: {oldValue} → {newValue}',
  'mail.bugmail.comment': '{comment}',
  'mail.bugmail.event.COMMENT': 'comment',
  'mail.bugmail.event.FIELD_CHANGE': 'changed',
  'mail.bugmail.event.ATTACHMENT': 'changed',
  'mail.bugmail.event.FLAG': 'changed',
  'mail.bugmail.event.WHINE': 'whine',
  'mail.whine.subject': '[Whine] {searchName} ({total} bugs)',
  'mail.whine.intro': '{total} bugs match your saved search "{searchName}".',
  'mail.whine.row': '{id} | {status} | {priority} | {summary}',
  'mail.whine.optOut':
    'To stop these emails, turn off WHINE notifications in your email preferences: {url}',
  'mail.whine.optOutNoUrl':
    'To stop these emails, turn off WHINE notifications in your email preferences (Profile -> preferences).',
};

export const mailNo: Catalog = {
  'mail.bugmail.subject': '[Feil {bugId}] {summary} ({event})',
  'mail.bugmail.digestSubject': 'Feil-digest ({updates})',
  'mail.bugmail.digestUpdate': 'endring',
  'mail.bugmail.digestUpdates': 'endringer',
  'mail.bugmail.changeLine': '{field}: {oldValue} → {newValue}',
  'mail.bugmail.comment': '{comment}',
  'mail.bugmail.event.COMMENT': 'kommentar',
  'mail.bugmail.event.FIELD_CHANGE': 'endret',
  'mail.bugmail.event.ATTACHMENT': 'endret',
  'mail.bugmail.event.FLAG': 'endret',
  'mail.bugmail.event.WHINE': 'mas',
  'mail.whine.subject': '[Mas] {searchName} ({total} feil)',
  'mail.whine.intro': '{total} feil samsvarer med ditt lagrede søk "{searchName}".',
  'mail.whine.row': '{id} | {status} | {priority} | {summary}',
  'mail.whine.optOut':
    'For å stoppe disse e-postene, slå av WHINE-varsler i e-postpreferansene dine: {url}',
  'mail.whine.optOutNoUrl':
    'For å stoppe disse e-postene, slå av WHINE-varsler i e-postpreferansene dine (Profil -> preferanser).',
};

export const mailCatalog: Record<Locale, Catalog> = {
  en: mailEn,
  no: mailNo,
};
