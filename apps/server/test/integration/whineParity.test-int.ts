/**
 * pv3 M5 task 86 (RED): Bugzilla 5.2 whine parity.
 *
 * Parity extensions to the existing createWhine contract under test:
 * - savedSearchIds adds the remaining searches to savedSearchId (kept for compatibility);
 * - onlyIfResults suppresses an event whose searches return no bugs;
 * - recipientGroupIds expands group membership at delivery time;
 * - hourUtc is the recipients' local wall-clock hour, using each user's IANA `timezone`
 *   setting (the legacy field name is retained at the API boundary).
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BooleanChart } from '@typezilla/shared';
import { prisma } from '../../src/db';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import { createSavedSearch } from '../../src/repositories/savedSearchRepository';
import { createWhine } from '../../src/repositories/whineRepository';
import {
  addToGroup,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  setControl,
  type Taxonomy,
  type TestUser,
} from '../helpers/fixtures';

const load = () => import(/* @vite-ignore */ '../../src/whine/scheduler');
const NEW: BooleanChart = [[{ field: 'status', operator: 'equals', value: 'NEW' }]];
const RESOLVED: BooleanChart = [[{ field: 'status', operator: 'equals', value: 'RESOLVED' }]];
const NOW = new Date('2026-03-02T09:05:00.000Z'); // Monday, outside DST transitions.

interface ParityWhineInput {
  savedSearchId: number;
  savedSearchIds?: number[];
  recipients: string[];
  recipientGroupIds?: number[];
  cadence: 'daily' | 'weekly';
  dayOfWeek?: number;
  hourUtc?: number;
  onlyIfResults?: boolean;
}

const createParityWhine = createWhine as unknown as (
  userId: number,
  input: ParityWhineInput,
) => ReturnType<typeof createWhine>;

const transportControl = vi.hoisted(() => ({
  gates: new Map<string, { hitNow: () => void; wait: Promise<void> }>(),
}));

vi.mock('../../src/notifications/transport', async (importOriginal) => {
  const original = await importOriginal<typeof import('../../src/notifications/transport')>();
  const getTransport = (): import('../../src/notifications/transport').MailTransport => ({
    sendMail: (async (mail: { to?: unknown }) => {
      const gate = transportControl.gates.get(String(mail.to));
      if (gate) {
        transportControl.gates.delete(String(mail.to));
        gate.hitNow();
        await gate.wait;
      }
      return original.getTransport().sendMail(mail as never);
    }) as unknown as import('../../src/notifications/transport').MailTransport['sendMail'],
  });
  return { ...original, getTransport };
});

function blockSend(to: string) {
  let hitNow!: () => void;
  const hit = new Promise<void>((resolve) => (hitNow = resolve));
  let open!: () => void;
  const wait = new Promise<void>((resolve) => (open = resolve));
  transportControl.gates.set(to, { hitNow, wait });
  return { hit, open };
}

beforeEach(() => {
  clearSentMails();
  transportControl.gates.clear();
});

let seedSequence = 0;
async function taxonomy(): Promise<Taxonomy> {
  return createTaxonomy(`whine-parity-${++seedSequence}`);
}

async function savedSearch(owner: TestUser, name: string, chart: BooleanChart = NEW) {
  return createSavedSearch(owner.id, name, chart);
}

async function setTimezone(user: TestUser, value: string) {
  await prisma.userSettingPreference.create({
    data: { userId: user.id, name: 'timezone', value },
  });
}

const mailTo = (email: string) => getSentMails().find((mail) => String(mail.to) === email);

describe('whine recipient-local scheduling', () => {
  it('delivers a daily event at 09:00 in each recipient IANA timezone, exactly once per recipient', async () => {
    const whiner = await createUser();
    const newYork = await createUser();
    const losAngeles = await createUser();
    await setTimezone(newYork, 'America/New_York');
    await setTimezone(losAngeles, 'America/Los_Angeles');
    const tax = await taxonomy();
    await insertBug(tax, { status: 'NEW', summary: 'local-time bug' });
    const search = await savedSearch(whiner, 'Local time');
    await createParityWhine(whiner.id, {
      savedSearchId: search.id,
      recipients: [newYork.email, losAngeles.email],
      cadence: 'daily',
      hourUtc: 9,
    });
    const { runDueWhines } = await load();

    await runDueWhines(NOW); // 04:05 in New York and 01:05 in Los Angeles.
    expect(getSentMails()).toEqual([]);

    await runDueWhines(new Date('2026-03-02T14:05:00.000Z')); // 09:05 in New York.
    expect(getSentMails().map((mail) => String(mail.to))).toEqual([newYork.email]);

    await runDueWhines(new Date('2026-03-02T16:05:00.000Z')); // Neither has a new local slot.
    expect(getSentMails()).toHaveLength(1);

    await runDueWhines(new Date('2026-03-02T17:05:00.000Z')); // 09:05 in Los Angeles.
    expect(
      getSentMails()
        .map((mail) => String(mail.to))
        .sort(),
    ).toEqual([newYork.email, losAngeles.email].sort());
  });
});

describe('whine result suppression', () => {
  it('does not send an only-if-results event when all of its searches are empty', async () => {
    const whiner = await createUser();
    const recipient = await createUser();
    const tax = await taxonomy();
    await insertBug(tax, { status: 'NEW', summary: 'not a resolved bug' });
    const search = await savedSearch(whiner, 'Resolved only', RESOLVED);
    await createParityWhine(whiner.id, {
      savedSearchId: search.id,
      recipients: [recipient.email],
      cadence: 'daily',
      onlyIfResults: true,
    });
    const { runDueWhines } = await load();

    await runDueWhines(NOW);

    expect(getSentMails()).toEqual([]);
  });
});

describe('whine events with multiple searches', () => {
  it('combines every search into one recipient mail with separate named sections and run links', async () => {
    const whiner = await createUser();
    const recipient = await createUser();
    const tax = await taxonomy();
    await insertBug(tax, { status: 'NEW', summary: 'new-search-result' });
    await insertBug(tax, { status: 'RESOLVED', summary: 'resolved-search-result' });
    const newSearch = await savedSearch(whiner, 'New section', NEW);
    const resolvedSearch = await savedSearch(whiner, 'Resolved section', RESOLVED);
    await createParityWhine(whiner.id, {
      savedSearchId: newSearch.id,
      savedSearchIds: [resolvedSearch.id],
      recipients: [recipient.email],
      cadence: 'daily',
    });
    const { runDueWhines } = await load();

    await runDueWhines(NOW);

    const mails = getSentMails();
    expect(mails).toHaveLength(1);
    const text = String(mails[0].text);
    expect(text).toContain('New section');
    expect(text).toContain('new-search-result');
    expect(text).toContain(`/saved-searches/${newSearch.id}/run`);
    expect(text).toContain('Resolved section');
    expect(text).toContain('resolved-search-result');
    expect(text).toContain(`/saved-searches/${resolvedSearch.id}/run`);
  });
});

describe('whine group recipients', () => {
  it('expands groups at delivery time and de-duplicates direct and group recipients case-insensitively', async () => {
    const whiner = await createUser();
    // The whiner is an admin (blessed authorization), not a member of the recipient group,
    // so the group expansion under test is exactly the seeded members.
    const adminGroup =
      (await prisma.group.findUnique({ where: { name: 'admin' } })) ??
      (await createGroupRow('admin'));
    await addToGroup(whiner.id, adminGroup.id);
    const direct = await createUser({ email: 'Direct@x.io' });
    const groupOnly = await createUser();
    const group = await createGroupRow('whine-recipients');
    await addToGroup(direct.id, group.id);
    await addToGroup(groupOnly.id, group.id);
    const tax = await taxonomy();
    await insertBug(tax, { status: 'NEW' });
    const search = await savedSearch(whiner, 'Group mail');
    await createParityWhine(whiner.id, {
      savedSearchId: search.id,
      recipients: ['direct@x.io'],
      recipientGroupIds: [group.id],
      cadence: 'daily',
    });
    const { runDueWhines } = await load();

    await runDueWhines(NOW);

    expect(
      getSentMails()
        .map((mail) => String(mail.to).toLowerCase())
        .sort(),
    ).toEqual([direct.email, groupOnly.email].map((email) => email.toLowerCase()).sort());
  });

  it('claims the whole group event once across overlapping scheduler instances', async () => {
    const whiner = await createUser();
    const adminGroup =
      (await prisma.group.findUnique({ where: { name: 'admin' } })) ??
      (await createGroupRow('admin'));
    await addToGroup(whiner.id, adminGroup.id);
    const direct = await createUser();
    const groupOnly = await createUser();
    const group = await createGroupRow('multi-instance-whine-recipients');
    await addToGroup(groupOnly.id, group.id);
    const tax = await taxonomy();
    await insertBug(tax, { status: 'NEW' });
    const search = await savedSearch(whiner, 'Claimed group mail');
    await createParityWhine(whiner.id, {
      savedSearchId: search.id,
      recipients: [direct.email],
      recipientGroupIds: [group.id],
      cadence: 'daily',
    });
    const gate = blockSend(direct.email);
    const { runDueWhines } = await load();

    const firstInstance = runDueWhines(NOW);
    await gate.hit;
    await runDueWhines(NOW); // Competes while the first delivery is still in flight.
    gate.open();
    await firstInstance;

    const addresses = getSentMails().map((mail) => String(mail.to));
    expect(addresses.sort()).toEqual([direct.email, groupOnly.email].sort());
  });
});

describe('whine recipient visibility', () => {
  it('filters every search independently for each recipient instead of disclosing the whiner-only bugs', async () => {
    const group = await createGroupRow('whine-secret');
    const whiner = await createUser();
    const insider = await createUser();
    const outsider = await createUser();
    await addToGroup(whiner.id, group.id);
    await addToGroup(insider.id, group.id);
    const open = await taxonomy();
    const hidden = await taxonomy();
    await setControl(hidden.product.id, group.id, { memberControl: 'Mandatory' });
    await insertBug(open, { status: 'NEW', summary: 'public-whine-result' });
    await insertBug(hidden, { status: 'NEW', summary: 'secret-whine-result' });
    const search = await savedSearch(whiner, 'Visibility filtered');
    await createParityWhine(whiner.id, {
      savedSearchId: search.id,
      recipients: [insider.email, outsider.email],
      cadence: 'daily',
    });
    const { runDueWhines } = await load();

    await runDueWhines(NOW);

    const insiderText = String(mailTo(insider.email)?.text);
    expect(insiderText).toContain('public-whine-result');
    expect(insiderText).toContain('secret-whine-result');
    const outsiderMail = mailTo(outsider.email);
    expect(outsiderMail).toBeDefined();
    expect(String(outsiderMail!.text)).toContain('public-whine-result');
    expect(String(outsiderMail!.text)).not.toContain('secret-whine-result');
    expect(outsiderMail!.subject).toBe('[Whine] Visibility filtered (1 bugs)');
  });
});
