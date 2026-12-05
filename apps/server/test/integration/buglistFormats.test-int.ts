/**
 * M4 task 65/77 — bug list feed outputs (`buglist.cgi?ctype=atom|ical|rdf`).
 *
 * Contract: GET /rest/buglist/atom, /rest/buglist/ics and /rest/buglist/rdf accept
 * the `/rest/bug` query (`quicksearch`, `chart`, `savedSearchId`, `columns`, `sort`,
 * `dir`, `limit`, `offset`, `title`) and return the matching, visibility-safe bugs:
 *   - atom: application/atom+xml Atom 1.0 feed, one <entry> per bug, with the
 *     product/component/assignee/reporter/status/resolution/priority/severity rows
 *     and the reporter as <author>.
 *   - ics: text/calendar VCALENDAR with one VTODO per bug, Bugzilla's UID/URL,
 *     STATUS from the closed statuses (NEEDS-ACTION otherwise), P1..P5 → PRIORITY,
 *     DUE from deadline, X-BUGZILLA-PRODUCT/COMPONENT/KEYWORDS; CRLF line endings.
 *   - rdf: application/rdf+xml with a bz:Seq of bz:bug entries carrying bz:id and one
 *     bz:<column> per displayed column.
 * All text is escaped in its format; unknown formats are 404.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import {
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  setControl,
} from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

async function seededBugs() {
  const t = await createTaxonomy('feed');
  const hit = await insertBug(t, { summary: 'Crash <save> & "export"' });
  await prisma.bug.update({
    where: { id: hit.id },
    data: {
      priority: 'P1',
      reporterEmail: 'reporter@x.io',
      deadline: new Date('2030-01-02T03:04:05.000Z'),
    },
  });
  const miss = await insertBug(t, { summary: 'unrelated filler' });
  return { t, hit, miss };
}

describe('bug list feeds — atom', () => {
  it('returns an escaped Atom feed for the quicksearch matches', async () => {
    const { hit } = await seededBugs();

    const res = await app.inject({
      method: 'GET',
      url: '/rest/buglist/atom?quicksearch=' + encodeURIComponent('Crash'),
    });

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toContain('application/atom+xml');
    const body = res.body;
    expect(body).toContain('<feed xmlns="http://www.w3.org/2005/Atom">');
    expect(body).toContain('<title>Bugs</title>');
    expect(body).toContain(`Bug ${hit.id} - Crash &lt;save&gt; &amp; &quot;export&quot;`);
    expect(body).toContain('<name>reporter@x.io</name>');
    expect(body).toContain('>P1<');
    expect(body).not.toContain('unrelated filler');
    expect((body.match(/<entry>/g) ?? []).length).toBe(1);
  });

  it('honours a custom title', async () => {
    await seededBugs();
    const res = await app.inject({ method: 'GET', url: '/rest/buglist/atom?title=My%20Feed' });
    expect(res.body).toContain('<title>My Feed</title>');
  });
});

describe('bug list feeds — ical', () => {
  it('returns one VTODO per bug with Bugzilla properties', async () => {
    const { hit } = await seededBugs();

    const res = await app.inject({ method: 'GET', url: '/rest/buglist/ics?quicksearch=Crash' });

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toContain('text/calendar');
    const body = res.body;
    expect(body).toContain('BEGIN:VCALENDAR');
    expect(body).toContain('VERSION:2.0');
    expect((body.match(/BEGIN:VTODO/g) ?? []).length).toBe(1);
    expect(body).toContain(`SUMMARY:Bug ${hit.id} - Crash <save> & "export"`);
    expect(body).toContain(`UID:${hit.id}@`);
    expect(body).toContain(`URL;VALUE=URI:http://`);
    expect(body).toContain('STATUS:NEEDS-ACTION');
    expect(body).toContain('PRIORITY:1');
    expect(body).toContain('DUE:20300102T030405Z');
    expect(body).toContain('X-BUGZILLA-PRODUCT:Pfeed');
    expect(body).toContain('X-BUGZILLA-COMPONENT:Compfeed');
    expect(body).toContain('\r\n');
  });

  it('maps a closed bug to COMPLETED', async () => {
    const t = await createTaxonomy('feed2');
    await insertBug(t, { summary: 'done', status: 'RESOLVED', resolution: 'FIXED' });

    const res = await app.inject({ method: 'GET', url: '/rest/buglist/ics?quicksearch=done' });

    expect(res.body).toContain('STATUS:COMPLETED');
  });
});

describe('bug list feeds — rdf', () => {
  it('returns a bz:Seq with the selected display columns', async () => {
    const { hit } = await seededBugs();

    const res = await app.inject({
      method: 'GET',
      url: '/rest/buglist/rdf?quicksearch=Crash&columns=id,summary,product',
    });

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toContain('application/rdf+xml');
    const body = res.body;
    expect(body).toContain('<Seq>');
    expect(body).toContain(`<bz:id nc:parseType="Integer">${hit.id}</bz:id>`);
    expect(body).toContain('<bz:summary>Crash &lt;save&gt; &amp; &quot;export&quot;</bz:summary>');
    expect(body).toContain('<bz:product>Pfeed</bz:product>');
  });
});

describe('bug list feeds — shared rules', () => {
  it('applies the normal visibility gate', async () => {
    const group = await createGroupRow('feed-secret');
    const t = await createTaxonomy('feed3');
    await setControl(t.product.id, group.id, {
      memberControl: 'Mandatory',
      otherControl: 'Mandatory',
    });
    await insertBug(t, { summary: 'hidden feed bug' });

    for (const format of ['atom', 'ics', 'rdf']) {
      const res = await app.inject({
        method: 'GET',
        url: `/rest/buglist/${format}?quicksearch=hidden`,
      });
      expect(res.statusCode, format).toBe(200);
      expect(res.body, format).not.toContain('hidden feed bug');
    }
  });

  it('runs a saved search by id', async () => {
    const { hit } = await seededBugs();
    const user = await createUser({ email: 'feed-saved@x.io' });
    const saved = await prisma.savedSearch.create({
      data: {
        userId: user.id,
        name: 'feed saved',
        isShared: true,
        chart: [[{ field: 'summary', operator: 'contains', value: 'Crash' }]],
      },
    });

    const res = await app.inject({
      method: 'GET',
      url: `/rest/buglist/atom?savedSearchId=${saved.id}`,
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).toContain(`Bug ${hit.id} -`);
    expect(res.body).not.toContain('unrelated filler');
  });

  it('rejects an unknown format with 404 and an invalid chart with 400', async () => {
    expect((await app.inject({ method: 'GET', url: '/rest/buglist/xml' })).statusCode).toBe(404);
    expect(
      (await app.inject({ method: 'GET', url: '/rest/buglist/atom?chart=nope' })).statusCode,
    ).toBe(400);
  });
});
