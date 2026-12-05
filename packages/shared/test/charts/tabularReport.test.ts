/**
 * Pure serializers for the /rest/report/table JSON contract.
 * Builder contract: packages/shared/src/charts/tabularReport.ts exports
 *   tabularToCSV(table): string
 *   renderTabularSVG(table, { plot: 'bar'|'line'|'pie' }): string
 *   renderTabularPNG(table, { plot: 'bar'|'line'|'pie' }): Uint8Array
 * Rendering is synchronous and deterministic: no wall clock, random ids or fonts
 * loaded from the environment. Labels are data, never SVG/XML markup.
 */
import { describe, expect, it } from 'vitest';
import { renderTabularPNG, renderTabularSVG, tabularToCSV } from '../../src/charts/tabularReport';

type Table = {
  row: string;
  column: string | null;
  page: string | null;
  total: number;
  capped: boolean;
  pages: {
    value: string | null;
    rows: string[];
    columns: string[];
    cells: number[][];
    rowTotals: number[];
    columnTotals: number[];
    total: number;
  }[];
};

const table = (): Table => ({
  row: 'status',
  column: 'resolution',
  page: null,
  total: 3,
  capped: false,
  pages: [
    {
      value: null,
      rows: ['NEW', 'RESOLVED'],
      columns: ['', 'FIXED'],
      cells: [
        [2, 0],
        [0, 1],
      ],
      rowTotals: [2, 1],
      columnTotals: [2, 1],
      total: 3,
    },
  ],
});

describe('tabularToCSV', () => {
  it('writes axes, empty intersections and totals as an RFC-4180 CSV matrix', () => {
    const csv = tabularToCSV(table());

    expect(csv).toBe(
      'status/resolution,,FIXED,Total\r\n' + 'NEW,2,0,2\r\n' + 'RESOLVED,0,1,1\r\n' + 'Total,2,1,3',
    );
  });

  it('quotes commas, quotes and newlines in dimension labels', () => {
    const input: Table = {
      row: 'product',
      column: null,
      page: null,
      total: 1,
      capped: false,
      pages: [
        {
          value: null,
          rows: ['say "hi",\nnow'],
          columns: ['Total'],
          cells: [[1]],
          rowTotals: [1],
          columnTotals: [1],
          total: 1,
        },
      ],
    };

    const csv = tabularToCSV(input);

    expect(csv).toBe('product,Total\r\n"say ""hi"",\nnow",1\r\nTotal,1');
  });

  it('identifies each page without merging page-local tables', () => {
    const input = table();
    input.page = 'product';
    input.pages = [
      { ...input.pages[0], value: 'First' },
      {
        ...input.pages[0],
        value: 'Second',
        cells: [
          [1, 0],
          [0, 0],
        ],
        rowTotals: [1, 0],
        columnTotals: [1, 0],
        total: 1,
      },
    ];

    const csv = tabularToCSV(input);

    expect(csv).toContain('product,First');
    expect(csv).toContain('product,Second');
    expect(csv.indexOf('product,First')).toBeLessThan(csv.indexOf('product,Second'));
  });
});

describe('renderTabularSVG', () => {
  it.each([
    ['bar', '<rect'],
    ['line', '<polyline'],
    ['pie', '<path'],
  ] as const)('renders a deterministic accessible %s chart', (plot, mark) => {
    const first = renderTabularSVG(table(), { plot });
    const second = renderTabularSVG(table(), { plot });

    expect(first).toBe(second);
    expect(first).toContain('<svg');
    expect(first).toContain('role="img"');
    expect(first).toContain(mark);
    expect(first).toContain('NEW');
    expect(first).toContain('RESOLVED');
  });

  it('escapes XML markup in every supplied label', () => {
    const input = table();
    input.pages[0].rows = ['<script>alert("x")</script>&'];

    const svg = renderTabularSVG(input, { plot: 'bar' });

    expect(svg).not.toContain('<script>');
    expect(svg).toContain('&lt;script&gt;alert("x")&lt;/script&gt;&amp;');
  });
});

describe('renderTabularPNG', () => {
  it('returns a valid PNG byte stream with no timestamp chunk', () => {
    const bytes = renderTabularPNG(table(), { plot: 'bar' });
    const text = Buffer.from(bytes).toString('latin1');

    expect([...bytes.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
    expect(text).toContain('IHDR');
    expect(text).toContain('IDAT');
    expect(text).toContain('IEND');
    expect(text).not.toContain('tIME');
  });

  it('is byte-for-byte deterministic and changes when chart data changes', () => {
    const changed = table();
    changed.pages[0].cells = [
      [3, 0],
      [0, 1],
    ];
    changed.pages[0].rowTotals = [3, 1];
    changed.pages[0].columnTotals = [3, 1];
    changed.pages[0].total = 4;
    changed.total = 4;

    const first = renderTabularPNG(table(), { plot: 'line' });
    const second = renderTabularPNG(table(), { plot: 'line' });
    const different = renderTabularPNG(changed, { plot: 'line' });

    expect(Buffer.from(second).equals(Buffer.from(first))).toBe(true);
    expect(Buffer.from(different).equals(Buffer.from(first))).toBe(false);
  });
});

describe('pieSlicePath full circle', () => {
  it('renders a full circle for a single nonzero slice instead of a degenerate path', () => {
    const input = table();
    input.pages = [
      {
        ...input.pages[0],
        rows: ['ONLY'],
        columns: ['Total'],
        cells: [[3]],
        rowTotals: [3],
        columnTotals: [3],
        total: 3,
      },
    ];

    const svg = renderTabularSVG(input, { plot: 'pie' });
    const path = svg.match(/<path d="([^"]+)"/)?.[1] ?? '';
    // The degenerate single-slice path has identical start/end points, so the
    // one arc renders nothing; a full circle must use two half-circle arcs.
    expect(path.match(/ A /g)?.length ?? 0).toBe(2);
  });
});

describe('tabularToCSV safety', () => {
  it('guards formula-injection in dimension labels', () => {
    const input: Table = {
      row: '=PRODUCTS',
      column: '+col',
      page: null,
      total: 1,
      capped: false,
      pages: [
        {
          value: null,
          rows: ['=HYPERLINK("http://evil")'],
          columns: ['@x', '-y'],
          cells: [[1, 0]],
          rowTotals: [1],
          columnTotals: [1, 0],
          total: 1,
        },
      ],
    };
    const csv = tabularToCSV(input);
    const lines = csv.split('\r\n');
    for (const line of lines) {
      for (const cell of line.split(',')) {
        expect(/^[=+\-@]/.test(cell.replace(/^"/, '').replace(/"$/, ''))).toBe(false);
      }
    }
    expect(csv).toContain("'=PRODUCTS");
    expect(csv).toContain("'=HYPERLINK");
  });

  it('uses CRLF line endings between page blocks', () => {
    const input = table();
    input.page = 'product';
    input.pages = [
      { ...input.pages[0], value: 'First' },
      { ...input.pages[0], value: 'Second' },
    ];
    const csv = tabularToCSV(input);
    expect(csv).toContain('\r\n\r\n');
    expect(csv).not.toMatch(/(?<!\r)\n(?!\r)/);
  });
});

describe('XML-invalid control characters', () => {
  it('strip control chars from labels in SVG output and in the title attribute', () => {
    const input = table();
    input.pages[0].rows = ['bad\x01\x02\x1flabel'];
    input.pages[0].cells = [[1]];
    input.pages[0].rowTotals = [1];
    input.pages[0].columnTotals = [1];
    input.pages[0].value = 'page\x00value';
    input.total = 1;
    const svg = renderTabularSVG(input, { plot: 'bar' });
    expect(svg).not.toContain('');
    expect(svg).not.toContain('\x02');
    expect(svg).not.toContain('\x1f');
    expect(svg).toContain('badlabel');
    // attribute (title) must additionally not contain raw tabs/newlines
    // biome-ignore lint/suspicious/noControlCharactersInRegex: asserting absence of tabs in SVG title text
    expect(svg).not.toMatch(/<title[^>]*>[^<]*\x09/);
  });
});

describe('multi-page representation', () => {
  const twoPages = (): Table => ({
    row: 'status',
    column: 'priority',
    page: 'product',
    total: 7,
    capped: false,
    pages: [
      {
        value: 'P1',
        rows: ['NEW', 'FIXED'],
        columns: ['P1', 'P2'],
        cells: [
          [2, 0],
          [0, 1],
        ],
        rowTotals: [2, 1],
        columnTotals: [2, 1],
        total: 3,
      },
      {
        value: 'P2',
        rows: ['NEW', 'FIXED'],
        columns: ['P1', 'P2'],
        cells: [
          [1, 0],
          [0, 3],
        ],
        rowTotals: [1, 3],
        columnTotals: [1, 3],
        total: 4,
      },
    ],
  });

  it('aggregates row totals across all pages into one chart', () => {
    const svg = renderTabularSVG(twoPages(), { plot: 'bar' });
    // One bar per aggregated row across ALL pages: NEW = 2+1 = 3 and
    // FIXED = 1+3 = 4 (page-0-only totals would be 2 and 1).
    const bars = svg.match(/<rect x="180"[^>]*>/g) ?? [];
    expect(bars).toHaveLength(2);
    const totals = [
      ...svg.matchAll(/<text x="\d+" y="\d+" font-size="13" fill="#111">(\d+)<\/text>/g),
    ].map((m) => Number(m[1]));
    expect(totals).toEqual([3, 4]);
    expect(svg).toContain('>NEW</text>');
    expect(svg).toContain('>FIXED</text>');
  });

  it('renders the same PNG bytes as the equivalent aggregated single-page table', () => {
    const multi = twoPages();
    const single: Table = {
      row: 'status',
      column: 'priority',
      page: null,
      total: 7,
      capped: false,
      pages: [
        {
          value: null,
          rows: ['NEW', 'FIXED'],
          columns: ['Total'],
          cells: [[3], [4]],
          rowTotals: [3, 4],
          columnTotals: [7],
          total: 7,
        },
      ],
    };
    expect(
      Buffer.from(renderTabularPNG(multi, { plot: 'bar' })).equals(
        Buffer.from(renderTabularPNG(single, { plot: 'bar' })),
      ),
    ).toBe(true);
  });

  it('encodes the row total in the title and uses no page-0-only slice', () => {
    const svg = renderTabularSVG(twoPages(), { plot: 'pie' });
    expect(svg).toContain('7 bugs');
    // One slice per aggregated row, weighted by the cross-page totals NEW = 3
    // and FIXED = 4 — not the page-0-only totals 2 and 1.
    const slices = svg.match(/<path d="[^"]+"/g) ?? [];
    expect(slices).toHaveLength(2);
    expect(svg).toContain('>NEW 3</text>');
    expect(svg).toContain('>FIXED 4</text>');
  });
});

describe('dynamic dimensions', () => {
  const manyRows = (n: number): Table => {
    const rows = Array.from({ length: n }, (_, i) => `row${i}`);
    const cells = rows.map(() => [1]);
    return {
      row: 'status',
      column: null,
      page: null,
      total: n,
      capped: false,
      pages: [
        {
          value: null,
          rows,
          columns: ['Total'],
          cells,
          rowTotals: rows.map(() => 1),
          columnTotals: [n],
          total: n,
        },
      ],
    };
  };

  it('grows the SVG viewBox beyond 360px for more than 8 rows', () => {
    const svg = renderTabularSVG(manyRows(12), { plot: 'bar' });
    const height = Number(svg.match(/viewBox="0 0 \d+ (\d+)"/)?.[1]);
    expect(height).toBeGreaterThan(360);
  });

  it('grows the PNG height beyond 360px for more than 8 rows', () => {
    const bytes = renderTabularPNG(manyRows(12), { plot: 'line' });
    // IHDR: signature(8) + len(4) + "IHDR"(4) + width(4) + height(4)
    const height = new DataView(bytes.buffer, bytes.byteOffset + 20, 4).getUint32(0);
    expect(height).toBeGreaterThan(360);
  });

  it('keeps 360px height for 8 or fewer rows', () => {
    const svg = renderTabularSVG(manyRows(8), { plot: 'pie' });
    expect(svg.match(/viewBox="0 0 \d+ (\d+)"/)?.[1]).toBe('360');
    const bytes = renderTabularPNG(manyRows(8), { plot: 'pie' });
    const height = new DataView(bytes.buffer, bytes.byteOffset + 20, 4).getUint32(0);
    expect(height).toBe(360);
  });
});
