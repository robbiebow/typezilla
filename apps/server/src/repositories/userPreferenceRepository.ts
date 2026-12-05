import { prisma } from '../db';
import { NotFoundError, ValidationError, ForbiddenError } from '../errors';

/**
 * Bugzilla 5.2 user preferences (userprefs.cgi): per-user stored values
 * layered over the site-wide SettingDefinition defaults. The legal-value
 * catalog below is the user-facing validation authority for the Settings
 * surface; unknown names 404, illegal values 400, disabled settings 403 on
 * writes, and disabled settings always expose the site default on reads.
 */
export interface UserPreferenceCatalogEntry {
  /** Human label used by the web UI; the canonical catalog also carries it. */
  label: string;
  defaultValue: string;
  legalValues: string[];
}

export const USER_PREFERENCE_CATALOG = {
  display_quips: { label: 'Display quips', defaultValue: 'on', legalValues: ['on', 'off'] },
  comment_sort_order: {
    label: 'Comment sort order',
    defaultValue: 'oldest_to_newest',
    legalValues: ['oldest_to_newest', 'newest_to_oldest', 'newest_to_oldest_desc_first'],
  },
  post_bug_submit_action: {
    label: 'After creating a bug',
    defaultValue: 'next_bug',
    legalValues: ['next_bug', 'same_bug', 'nothing'],
  },
  csv_colsepchar: { label: 'CSV column separator', defaultValue: ',', legalValues: [',', ';'] },
  zoom_textareas: { label: 'Zoom text areas', defaultValue: 'on', legalValues: ['on', 'off'] },
  state_addselfcc: {
    label: 'Add myself to CC',
    defaultValue: 'cc_unless_role',
    legalValues: ['always', 'never', 'cc_unless_role'],
  },
  skin: {
    label: 'Skin',
    // 5.2 skin filenames plus the local fixture set ('classic'/'modern' from
    // the admin tests) so the two surfaces validate against one list.
    defaultValue: 'Dusk',
    legalValues: ['Dusk', 'standard', 'classic', 'modern', 'dark'],
  },
  lang: { label: 'Language', defaultValue: 'en', legalValues: ['en', 'no'] },
  quote_replies: {
    label: 'Quote replies',
    defaultValue: 'quoted_reply',
    legalValues: ['quoted_reply', 'simple_reply', 'off'],
  },
  comment_box_position: {
    label: 'Comment box position',
    defaultValue: 'before_comments',
    legalValues: ['before_comments', 'after_comments'],
  },
  timezone: { label: 'Timezone', defaultValue: 'local', legalValues: ['local', 'UTC', 'GMT'] },
  quicksearch_fulltext: {
    label: 'Quicksearch full text',
    defaultValue: 'on',
    legalValues: ['on', 'off'],
  },
  email_format: { label: 'Email format', defaultValue: 'html', legalValues: ['html', 'text_only'] },
  bugmail_delivery: {
    label: 'Bugmail delivery',
    defaultValue: 'immediate',
    legalValues: ['immediate', 'digest'],
  },
  requestee_cc: { label: 'Requestee CC', defaultValue: 'on', legalValues: ['on', 'off'] },
  bugmail_new_prefix: {
    label: 'New bugmail prefix',
    defaultValue: 'on',
    legalValues: ['on', 'off'],
  },
  possible_duplicates: {
    label: 'Possible duplicates',
    defaultValue: 'on',
    legalValues: ['on', 'off'],
  },
} as const satisfies Record<string, UserPreferenceCatalogEntry>;

export type UserPreferenceName = keyof typeof USER_PREFERENCE_CATALOG;

export interface UserPreferenceRow {
  name: string;
  value: string;
  defaultValue: string;
  legalValues: string[];
  isActive: boolean;
  isDefault: boolean;
}

/** Throws NotFoundError for unknown setting names; used to reject unknown routes before body parsing. */
export function assertKnownSetting(name: string): void {
  catalogEntry(name);
}

const catalogEntry = (name: string) => {
  const entry = (USER_PREFERENCE_CATALOG as Record<string, UserPreferenceCatalogEntry>)[name];
  if (!entry) throw new NotFoundError('setting not found');
  return entry;
};

async function definitionOrThrow(name: string) {
  const row = await prisma.settingDefinition.findUnique({ where: { name } });
  if (!row) throw new NotFoundError('setting not found');
  return row;
}

const buildRow = (
  name: string,
  storedValue: string | null,
  definition: { defaultValue: string; isActive: boolean },
): UserPreferenceRow => {
  const entry = catalogEntry(name);
  // Disabled settings always expose the site default, never a stale stored value.
  const value = definition.isActive
    ? (storedValue ?? definition.defaultValue)
    : definition.defaultValue;
  return {
    name,
    value,
    defaultValue: definition.defaultValue,
    legalValues: [...entry.legalValues],
    isActive: definition.isActive,
    isDefault: value === definition.defaultValue,
  };
};

/** Reads the caller's stored value and the definition together. A missing
 * definition falls back to the catalog default (treated as active), matching
 * the list behavior; unknown catalog names are rejected by the caller. */
async function readRow(userId: number, name: string): Promise<UserPreferenceRow> {
  const row = await prisma.settingDefinition.findUnique({ where: { name } });
  const definition = row ?? {
    defaultValue: catalogEntry(name).defaultValue,
    isActive: true,
  };
  const preference = await prisma.userSettingPreference.findUnique({
    where: { userId_name: { userId, name } },
  });
  return buildRow(name, preference?.value ?? null, definition);
}

/** Every catalog setting with the caller's effective value, in catalog order. */
export async function listUserPreferences(userId: number): Promise<UserPreferenceRow[]> {
  const definitions = await prisma.settingDefinition.findMany({
    where: { name: { in: Object.keys(USER_PREFERENCE_CATALOG) } },
  });
  const byName = new Map(definitions.map((row) => [row.name, row]));
  const preferences = await prisma.userSettingPreference.findMany({
    where: { userId, name: { in: Object.keys(USER_PREFERENCE_CATALOG) } },
  });
  const stored = new Map(preferences.map((row) => [row.name, row.value]));
  return Object.keys(USER_PREFERENCE_CATALOG).map((name) => {
    const definition = byName.get(name);
    return buildRow(
      name,
      stored.get(name) ?? null,
      definition ?? {
        defaultValue: USER_PREFERENCE_CATALOG[name as UserPreferenceName].defaultValue,
        isActive: true,
      },
    );
  });
}

export async function getUserPreference(userId: number, name: string): Promise<UserPreferenceRow> {
  catalogEntry(name);
  return readRow(userId, name);
}

/** Writes the caller's value; disabled settings are forbidden, illegal values are rejected. */
export async function setUserPreference(
  userId: number,
  name: string,
  value: string,
): Promise<UserPreferenceRow> {
  const entry = catalogEntry(name);
  const definition = await definitionOrThrow(name);
  if (!definition.isActive) throw new ForbiddenError('setting is disabled');
  if (!entry.legalValues.includes(value)) {
    throw new ValidationError(`illegal value for ${name}`);
  }
  await prisma.userSettingPreference.upsert({
    where: { userId_name: { userId, name } },
    update: { value },
    create: { userId, name, value },
  });
  return readRow(userId, name);
}

/** Validates and persists several settings atomically. Any invalid entry rejects the whole batch. */
export async function saveUserPreferences(
  userId: number,
  values: Record<string, string>,
): Promise<UserPreferenceRow[]> {
  for (const [name, value] of Object.entries(values)) {
    const entry = catalogEntry(name);
    const definition = await definitionOrThrow(name);
    if (!definition.isActive) throw new ForbiddenError('setting is disabled');
    if (!entry.legalValues.includes(value)) {
      throw new ValidationError(`illegal value for ${name}`);
    }
  }
  if (Object.keys(values).length > 0) {
    await prisma.$transaction(
      Object.entries(values).map(([name, value]) =>
        prisma.userSettingPreference.upsert({
          where: { userId_name: { userId, name } },
          update: { value },
          create: { userId, name, value },
        }),
      ),
    );
  }
  return Promise.all(Object.keys(values).map((name) => readRow(userId, name)));
}

/** Resets the caller's preference to the site default (removes the override). */
export async function resetUserPreference(
  userId: number,
  name: string,
): Promise<UserPreferenceRow> {
  catalogEntry(name);
  await definitionOrThrow(name);
  await prisma.userSettingPreference.deleteMany({ where: { userId, name } });
  return readRow(userId, name);
}

/** Validation shared with the admin default surface (existing admin routes). */
export function assertCatalogValue(name: string, value: string): void {
  const entry = (USER_PREFERENCE_CATALOG as Record<string, UserPreferenceCatalogEntry>)[name];
  if (!entry) return; // Unknown names are handled by the caller as 404.
  if (!entry.legalValues.includes(value)) throw new ValidationError(`illegal value for ${name}`);
}
