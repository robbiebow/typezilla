/**
 * pv3 M8 task 115 — performance benchmark.
 *
 * Seeds 100,000 bugs (plus one comment each) through Prisma, then measures the
 * hot read paths that the M4/M6 work introduced: quicksearch, boolean-chart
 * search, comment full-text search, grouped reports, CSV export, bug-list feeds
 * and the long format. Run with:
 *
 *   corepack pnpm --filter @typezilla/server test:perf
 *
 * The measured numbers feed docs/perf-baseline.md and task 117 (only measured
 * bottlenecks are fixed).
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { listBugs } from '../../src/repositories/bugRepository';
import { runReport } from '../../src/repositories/reportRepository';
import { createTaxonomy, createUser, loginAs } from '../helpers/fixtures';

const BUG_COUNT = 100_000;
const BATCH = 5_000;

interface Result {
  label: string;
  ms: number;
  rows: number;
  note?: string;
}

const results: Result[] = [];

async function measure(label: string, fn: () => Promise<number>): Promise<void> {
  // One warm-up for JIT/connection pooling, then the measured run.
  await fn();
  const started = performance.now();
  const rows = await fn();
  const ms = performance.now() - started;
  results.push({ label, ms: Math.round(ms), rows });
}

describe('100k-bug performance benchmark', () => {
  let app: ReturnType<typeof buildApp>;
  let cookie: string;
  let userId: number;
  let taxonomy: Awaited<ReturnType<typeof createTaxonomy>>;

  beforeAll(async () => {
    taxonomy = await createTaxonomy('perf');
    const user = await createUser({ email: 'perf@x.io' });
    userId = user.id;
    app = buildApp();
    cookie = await loginAs(app, user);

    for (let start = 0; start < BUG_COUNT; start += BATCH) {
      const bugs = Array.from({ length: Math.min(BATCH, BUG_COUNT - start) }, (_, offset) => {
        const i = start + offset;
        return {
          productId: taxonomy.product.id,
          componentId: taxonomy.component.id,
          versionId: taxonomy.version.id,
          summary: i % 2 === 0 ? `Crash in module ${i}` : `Request latency regression ${i}`,
          status: i % 3 === 0 ? 'CONFIRMED' : 'UNCONFIRMED',
          severity: i % 4 === 0 ? 'critical' : 'normal',
          priority: i % 5 === 0 ? 'P1' : 'P3',
          reporterEmail: 'reporter@x.io',
          assigneeEmail: i % 7 === 0 ? 'dev@x.io' : null,
          createdAt: new Date(Date.now() - i * 60_000),
        };
      });
      await prisma.bug.createMany({ data: bugs });
    }

    const ids = (await prisma.bug.findMany({ select: { id: true }, orderBy: { id: 'asc' } })).map(
      (row) => row.id,
    );
    for (let start = 0; start < ids.length; start += BATCH) {
      await prisma.bugComment.createMany({
        data: ids.slice(start, start + BATCH).map((bugId, offset) => ({
          bugId,
          authorEmail: 'reporter@x.io',
          text:
            (start + offset) % 10 === 0
              ? `Deadlock observed in worker ${start + offset}`
              : `Follow-up note ${start + offset}`,
        })),
      });
    }

    // Group controls must not hide the seeded product from the benchmark viewer.
    expect(await prisma.bug.count()).toBe(BUG_COUNT);
  }, 30 * 60_000);

  afterAll(async () => {
    await app.close();
    // eslint-disable-next-line no-console
    console.table(results);
  });

  it('measures quicksearch over 100k bugs', async () => {
    await measure('GET /rest/bug?quicksearch=Crash (limit 50)', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/rest/bug?quicksearch=Crash&limit=50',
        headers: { cookie },
      });
      expect(res.statusCode).toBe(200);
      return res.json().bugs.length as number;
    });
  });

  it('measures boolean-chart search', async () => {
    await measure('listBugs chart status=CONFIRMED + severity=critical', async () => {
      const page = await listBugs(userId, {
        chart: [
          [
            { field: 'status', operator: 'equals', value: 'CONFIRMED' },
            { field: 'severity', operator: 'equals', value: 'critical' },
          ],
        ],
        limit: 50,
      });
      return page.bugs.length;
    });
  });

  it('measures comment full-text quicksearch', async () => {
    await measure('GET /rest/bug?quicksearch=Deadlock (limit 50)', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/rest/bug?quicksearch=Deadlock&limit=50',
        headers: { cookie },
      });
      expect(res.statusCode).toBe(200);
      return res.json().bugs.length as number;
    });
  });

  it('measures grouped reports', async () => {
    await measure('runReport groupBy=status quicksearch=Crash', async () => {
      const report = await runReport(userId, { groupBy: 'status', quicksearch: 'Crash' });
      return report.groups.length;
    });
  });

  it('measures CSV export (10k cap)', async () => {
    await measure('GET /rest/bug.csv?quicksearch=Crash', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/rest/bug.csv?quicksearch=Crash',
        headers: { cookie },
      });
      expect(res.statusCode).toBe(200);
      return res.body.split('\n').length - 1;
    });
  });

  it('measures bug-list feeds', async () => {
    await measure('GET /rest/buglist/atom?quicksearch=Crash (limit 50)', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/rest/buglist/atom?quicksearch=Crash&limit=50',
        headers: { cookie },
      });
      expect(res.statusCode).toBe(200);
      return (res.body.match(/<entry>/g) ?? []).length;
    });
  });

  it('measures the long format', async () => {
    await measure('GET /rest/buglist/long?quicksearch=Crash (capped 10k)', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/rest/buglist/long?quicksearch=Crash',
        headers: { cookie },
      });
      expect(res.statusCode).toBe(200);
      return (res.body.match(/<section class="bug">/g) ?? []).length;
    });
  });
});
