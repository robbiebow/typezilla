/**
 * M4 buglist time-summary output (`buglist.cgi?timesummary=1`).
 *
 * Contract: GET /rest/buglist/timesummary accepts the normal bug-list filters,
 * returns escaped HTML, and sums estimated/remaining/actual time over exactly
 * the visible matching bugs. Access requires authentication and the existing
 * strict timetrackinggroup membership; unauthorized responses leak no times.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { setSystemParameter } from '../../src/repositories/systemParameterRepository';
import {
  addToGroup,
  createApiKeyFor,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  setControl,
  type Taxonomy,
  type TestUser,
} from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

async function apiHeaders(user: TestUser) {
  const { key } = await createApiKeyFor(user);
  return { authorization: `ApiKey ${key}` };
}

async function setupAccess(suffix: string) {
  await setSystemParameter('timetrackinggroup', `timers-${suffix}`);
  const timers = await createGroupRow(`timers-${suffix}`);
  const member = await createUser({ email: `time-member-${suffix}@example.com` });
  const outsider = await createUser({ email: `time-outsider-${suffix}@example.com` });
  await addToGroup(member.id, timers.id);
  return {
    member,
    memberHeaders: await apiHeaders(member),
    outsiderHeaders: await apiHeaders(outsider),
  };
}

async function setTimes(bugId: number, estimatedTime: string | null, remainingTime: string | null) {
  await prisma.bug.update({ where: { id: bugId }, data: { estimatedTime, remainingTime } });
}

function addWork(bugId: number, workTime: string) {
  return prisma.bugComment.create({
    data: { bugId, authorEmail: 'worker@example.com', text: 'work', workTime },
  });
}

function chart(field: string, value: string) {
  return encodeURIComponent(JSON.stringify([[{ field, operator: 'equals', value }]]));
}

describe('GET /rest/buglist/timesummary', () => {
  it('renders escaped bug text and consistent estimated, remaining, and derived actual-time totals', async () => {
    const { memberHeaders } = await setupAccess('totals');
    const t = await createTaxonomy('time-summary-totals');
    const first = await insertBug(t, { summary: 'Time <summary> & "total" one' });
    const second = await insertBug(t, { summary: 'Time summary total two' });
    await setTimes(first.id, '10.25', '2.50');
    await setTimes(second.id, '5.00', '0.50');
    await addWork(first.id, '1.25');
    await addWork(first.id, '1.75');
    await addWork(second.id, '3.25');

    const res = await app.inject({
      method: 'GET',
      url: '/rest/buglist/timesummary?quicksearch=' + encodeURIComponent('Time'),
      headers: memberHeaders,
    });

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toContain('text/html');
    expect(res.body).toContain('Time &lt;summary&gt; &amp; &quot;total&quot; one');
    expect(res.body).not.toContain('Time <summary> & "total" one');
    for (const label of ['Estimated Time', 'Remaining Time', 'Actual Time', 'Total']) {
      expect(res.body).toContain(label);
    }
    // Per-bug actual values are derived from all work-time comments.
    expect(res.body).toContain('3.00');
    expect(res.body).toContain('3.25');
    // Totals: estimated 10.25 + 5.00; remaining 2.50 + 0.50; actual 3.00 + 3.25.
    expect(res.body).toContain('15.25');
    expect(res.body).toContain('6.25');
  });

  it('applies bug-list filters and visibility before calculating every total', async () => {
    const { memberHeaders } = await setupAccess('filtered');
    const t = await createTaxonomy('time-summary-filtered');
    const included = await insertBug(t, { summary: 'time filtered included', status: 'NEW' });
    const wrongStatus = await insertBug(t, {
      summary: 'time filtered wrong status',
      status: 'RESOLVED',
    });
    await setTimes(included.id, '2.00', '1.00');
    await setTimes(wrongStatus.id, '20.00', '20.00');
    await addWork(included.id, '1.50');
    await addWork(wrongStatus.id, '20.00');

    const hiddenTaxonomy: Taxonomy = await createTaxonomy('time-summary-hidden');
    const hiddenGroup = await createGroupRow('time-summary-hidden-group');
    await setControl(hiddenTaxonomy.product.id, hiddenGroup.id, {
      memberControl: 'Mandatory',
      otherControl: 'Mandatory',
    });
    const hidden = await insertBug(hiddenTaxonomy, {
      summary: 'time filtered hidden secret',
      status: 'NEW',
    });
    await setTimes(hidden.id, '99.00', '99.00');
    await addWork(hidden.id, '99.00');

    const res = await app.inject({
      method: 'GET',
      url: `/rest/buglist/timesummary?quicksearch=${encodeURIComponent('time filtered')}&chart=${chart('status', 'NEW')}`,
      headers: memberHeaders,
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).toContain('time filtered included');
    expect(res.body).not.toContain('time filtered wrong status');
    expect(res.body).not.toContain('time filtered hidden secret');
    for (const expectedTotal of ['2.00', '1.00', '1.50']) {
      expect(res.body).toContain(expectedTotal);
    }
    expect(res.body).not.toContain('20.00');
    expect(res.body).not.toContain('99.00');
  });

  it('rejects a user outside timetrackinggroup without leaking bug time data', async () => {
    const { outsiderHeaders } = await setupAccess('denied');
    const t = await createTaxonomy('time-summary-denied');
    const bug = await insertBug(t, { summary: 'unauthorized time summary' });
    await setTimes(bug.id, '12.34', '5.67');
    await addWork(bug.id, '8.90');

    const res = await app.inject({
      method: 'GET',
      url:
        '/rest/buglist/timesummary?quicksearch=' + encodeURIComponent('unauthorized time summary'),
      headers: outsiderHeaders,
    });

    expect(res.statusCode).toBe(403);
    expect(res.body).not.toContain('12.34');
    expect(res.body).not.toContain('5.67');
    expect(res.body).not.toContain('8.90');
  });

  it('requires authentication before revealing the time summary', async () => {
    await setupAccess('anonymous');
    const t = await createTaxonomy('time-summary-anonymous');
    const bug = await insertBug(t, { summary: 'anonymous time summary' });
    await setTimes(bug.id, '12.34', '5.67');

    const res = await app.inject({
      method: 'GET',
      url: '/rest/buglist/timesummary?quicksearch=' + encodeURIComponent('anonymous time summary'),
    });

    expect(res.statusCode).toBe(401);
    expect(res.body).not.toContain('12.34');
    expect(res.body).not.toContain('5.67');
  });

  it('aggregates every visible match beyond the default 50-bug page', async () => {
    const { memberHeaders } = await setupAccess('pagination');
    const t = await createTaxonomy('time-summary-pagination');
    for (let i = 0; i < 51; i += 1) {
      const bug = await insertBug(t, { summary: `time pagination ${i}` });
      await setTimes(bug.id, '1.00', '1.00');
      await addWork(bug.id, '1.00');
    }

    const res = await app.inject({
      method: 'GET',
      url: `/rest/buglist/timesummary?quicksearch=${encodeURIComponent('time pagination')}`,
      headers: memberHeaders,
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).toContain('51.00');
    expect(res.body.match(/<tr><td>Bug /g)).toHaveLength(51);
    // The complete set carries no truncation indicator.
    expect(res.body).not.toContain('truncated at the max_search_results cap');
  });

  it('caps rows at max_search_results and marks totals as covering only the shown bugs', async () => {
    await setSystemParameter('max_search_results', '2');
    const { memberHeaders } = await setupAccess('cap');
    const t = await createTaxonomy('time-summary-cap');
    for (let i = 0; i < 4; i += 1) {
      const bug = await insertBug(t, { summary: `time cap ${i}` });
      await setTimes(bug.id, '1.00', '1.00');
      await addWork(bug.id, '1.00');
    }

    const res = await app.inject({
      method: 'GET',
      url: `/rest/buglist/timesummary?quicksearch=${encodeURIComponent('time cap')}`,
      headers: memberHeaders,
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.match(/<tr><td>Bug /g)).toHaveLength(2);
    // Totals cover the shown bugs (2.00), never the capped-out full set (4.00).
    expect(res.body).toContain('<td>2.00</td>');
    expect(res.body).not.toContain('<td>4.00</td>');
    expect(res.body).toContain('of 4 matching bugs');
    expect(res.body).toContain('truncated at the max_search_results cap');
  });

  it.each(['', 'missing-time-summary-group'])(
    'denies the summary when timetrackinggroup is %s',
    async (groupName) => {
      const { memberHeaders } = await setupAccess('misconfigured');
      await setSystemParameter('timetrackinggroup', groupName);
      const t = await createTaxonomy(`time-summary-config-${groupName || 'blank'}`);
      const bug = await insertBug(t, { summary: 'misconfigured time summary' });
      await setTimes(bug.id, '12.34', '5.67');

      const res = await app.inject({
        method: 'GET',
        url:
          '/rest/buglist/timesummary?quicksearch=' +
          encodeURIComponent('misconfigured time summary'),
        headers: memberHeaders,
      });

      expect(res.statusCode).toBe(403);
      expect(res.body).not.toContain('12.34');
      expect(res.body).not.toContain('5.67');
    },
  );
});
