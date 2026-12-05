/**
 * Tabular report serializers (M4 charts): pure functions turning a
 * `TabularTable` into an RFC-4180 CSV, an accessible deterministic SVG and a
 * deterministic PNG. No clocks, random ids or environment fonts — identical
 * input always produces byte-identical output.
 *
 * Charts (SVG/PNG) use a faithful multi-page representation: every page's data
 * is reflected by summing each row's rowTotals (which already include every
 * column) across all pages, so the chart encodes the whole table, not just
 * page 1. Bars/lines/pies use that aggregated row axis; charts grow taller
 * beyond 8 rows instead of overflowing.
 */
import { deflateSync } from 'node:zlib';

export type TabularPage = {
  value: string | null;
  rows: string[];
  columns: string[];
  cells: number[][];
  rowTotals: number[];
  columnTotals: number[];
  total: number;
};

export type TabularTable = {
  row: string;
  column: string | null;
  page: string | null;
  total: number;
  capped: boolean;
  pages: TabularPage[];
};

export type TabularPlot = 'bar' | 'line' | 'pie';

const CRLF = '\r\n';

function csvEscape(value: string): string {
  // Formula-injection guard: prefix leading = + - @ with an apostrophe so
  // spreadsheets do not evaluate the cell as a formula.
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

function stripInvalidControls(value: string, { keepText = false } = {}): string {
  let out = '';
  for (const ch of value) {
    const code = ch.codePointAt(0)!;
    if (code < 0x20 && !(keepText && (code === 0x09 || code === 0x0a || code === 0x0d))) continue;
    if (code === 0x7f) continue;
    out += ch;
  }
  return out;
}

function escapeXml(value: string): string {
  return stripInvalidControls(value, { keepText: true })
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeXmlAttribute(value: string): string {
  return stripInvalidControls(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** RFC-4180 serialization of the table (one block per page, blank line between). */
export function tabularToCSV(table: TabularTable): string {
  const multiColumn = table.column !== null;
  const blocks: string[] = [];
  for (const page of table.pages) {
    const lines: string[] = [];
    if (table.page !== null) {
      lines.push([table.page, page.value ?? ''].map(csvEscape).join(','));
    }
    const header = [table.column ? `${table.row}/${table.column}` : table.row, ...page.columns];
    if (multiColumn) header.push('Total');
    lines.push(header.map(csvEscape).join(','));
    for (let i = 0; i < page.rows.length; i++) {
      const row = [page.rows[i], ...page.cells[i].map(String)];
      if (multiColumn) row.push(String(page.rowTotals[i]));
      lines.push(row.map(csvEscape).join(','));
    }
    const totalRow = ['Total', ...page.columnTotals.map(String)];
    if (multiColumn) totalRow.push(String(page.total));
    lines.push(totalRow.map(csvEscape).join(','));
    blocks.push(lines.join(CRLF));
  }
  return blocks.join(`${CRLF}${CRLF}`);
}

// ── Chart layout ──────────────────────────────────────────────────────────────

const CHART_W = 640;

/** Rows are laid out top-down; grow beyond 360px once they no longer fit. */
function chartHeight(rowCount: number): number {
  return rowCount <= 8 ? 360 : 60 + rowCount * 40;
}

/** Aggregate every page's per-row totals into one row axis (all column data
 * is included via the per-page rowTotals). */
function aggregateRows(table: TabularTable): { labels: string[]; values: number[] } {
  const totals = new Map<string, number>();
  for (const page of table.pages) {
    for (let i = 0; i < page.rows.length; i++) {
      const label = page.rows[i];
      totals.set(label, (totals.get(label) ?? 0) + page.rowTotals[i]);
    }
  }
  const labels = [...totals.keys()];
  return { labels, values: labels.map((l) => totals.get(l)!) };
}

// ── SVG ──────────────────────────────────────────────────────────────────────

const SVG_W = CHART_W;

function pieSlicePath(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number,
): string {
  if (endAngle - startAngle >= Math.PI * 2 - 1e-9) {
    // Full circle: two half arcs (a single degenerate arc with identical
    // endpoints renders nothing).
    return `M ${cx - r} ${cy} A ${r} ${r} 0 1 1 ${cx + r} ${cy} A ${r} ${r} 0 1 1 ${cx - r} ${cy} Z`;
  }
  const start = { x: cx + r * Math.cos(startAngle), y: cy + r * Math.sin(startAngle) };
  const end = { x: cx + r * Math.cos(endAngle), y: cy + r * Math.sin(endAngle) };
  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
  return `M ${cx} ${cy} L ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)} Z`;
}

export function renderTabularSVG(table: TabularTable, options: { plot: TabularPlot }): string {
  const { labels, values } = aggregateRows(table);
  const height = chartHeight(labels.length);
  const max = Math.max(1, ...values);
  const palette = ['#2563eb', '#059669', '#d97706', '#dc2626', '#7c3aed', '#0891b2'];
  let marks = '';
  if (options.plot === 'bar') {
    marks = values
      .map((v, i) => {
        const width = Math.round((v / max) * 420);
        const y = 40 + i * 40;
        return (
          `<text x="20" y="${y + 17}" font-size="13" fill="#111">${escapeXml(String(labels[i] ?? ''))}</text>` +
          `<rect x="180" y="${y}" width="${width}" height="24" fill="${palette[i % palette.length]}"/>` +
          `<text x="${180 + width + 8}" y="${y + 17}" font-size="13" fill="#111">${v}</text>`
        );
      })
      .join('');
  } else if (options.plot === 'line') {
    const plotW = 420;
    const plotH = height - 120;
    const originX = 100;
    const originY = height - 60;
    const stepX = labels.length > 1 ? plotW / (labels.length - 1) : 0;
    const points = values.map((v, i) => ({
      x: originX + i * stepX,
      y: originY - (v / max) * plotH,
      label: labels[i] ?? '',
      value: v,
    }));
    marks =
      `<polyline fill="none" stroke="#2563eb" stroke-width="2" points="${points
        .map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`)
        .join(' ')}"/>` +
      points
        .map((p) => {
          return (
            `<circle cx="${p.x.toFixed(2)}" cy="${p.y.toFixed(2)}" r="4" fill="#2563eb"/>` +
            `<text x="${(p.x - 14).toFixed(2)}" y="${(p.y - 10).toFixed(2)}" font-size="12" fill="#111">${escapeXml(p.label)} ${p.value}</text>`
          );
        })
        .join('');
  } else {
    const cx = 320;
    const cy = Math.round(height / 2);
    const r = Math.min(130, cy - 40);
    const total = values.reduce((a, b) => a + b, 0) || 1;
    let angle = -Math.PI / 2;
    marks =
      values
        .map((v, i) => {
          const slice = (v / total) * Math.PI * 2;
          const path = pieSlicePath(cx, cy, r, angle, angle + slice);
          angle += slice;
          return `<path d="${path}" fill="${palette[i % palette.length]}"/>`;
        })
        .join('') +
      values
        .map((v, i) => {
          const label = labels[i] ?? '';
          const y = 30 + i * 26;
          return (
            `<rect x="30" y="${y - 12}" width="14" height="14" fill="${palette[i % palette.length]}"/>` +
            `<text x="52" y="${y}" font-size="13" fill="#111">${escapeXml(String(label ?? ''))} ${v}</text>`
          );
        })
        .join('');
  }
  const title = `${table.row}${table.column ? `/${table.column}` : ''}: ${table.total} bugs`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXmlAttribute(title)}" viewBox="0 0 ${SVG_W} ${height}">` +
    `<title>${escapeXml(title)}</title>` +
    `<rect x="0" y="0" width="${SVG_W}" height="${height}" fill="#ffffff"/>` +
    marks +
    '</svg>'
  );
}

// ── PNG ──────────────────────────────────────────────────────────────────────

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const typeBytes = new TextEncoder().encode(type);
  const length = new Uint8Array(4);
  new DataView(length.buffer).setUint32(0, data.length);
  const crc = new Uint8Array(4);
  const combined = new Uint8Array(typeBytes.length + data.length);
  combined.set(typeBytes, 0);
  combined.set(data, typeBytes.length);
  new DataView(crc.buffer).setUint32(0, crc32(combined) >>> 0);
  const out = new Uint8Array(12 + data.length);
  out.set(length, 0);
  out.set(typeBytes, 4);
  out.set(data, 8);
  out.set(crc, 8 + data.length);
  return out;
}

function encodePng(width: number, height: number, rgb: Uint8Array): Uint8Array {
  const ihdr = new Uint8Array(13);
  const view = new DataView(ihdr.buffer);
  view.setUint32(0, width);
  view.setUint32(4, height);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type RGB
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace
  const stride = width * 3;
  const raw = new Uint8Array((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter: none
    raw.set(rgb.subarray(y * stride, (y + 1) * stride), y * (stride + 1) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  const signature = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const out = new Uint8Array(
    signature.length +
      pngChunk('IHDR', ihdr).length +
      pngChunk('IDAT', idat).length +
      pngChunk('IEND', new Uint8Array(0)).length,
  );
  let offset = 0;
  out.set(signature, offset);
  offset += signature.length;
  let chunk = pngChunk('IHDR', ihdr);
  out.set(chunk, offset);
  offset += chunk.length;
  chunk = pngChunk('IDAT', idat);
  out.set(chunk, offset);
  offset += chunk.length;
  chunk = pngChunk('IEND', new Uint8Array(0));
  out.set(chunk, offset);
  offset += chunk.length;
  return out;
}

type Rgb = [number, number, number];

const PALETTE: Rgb[] = [
  [37, 99, 235],
  [5, 150, 105],
  [217, 119, 6],
  [220, 38, 38],
  [124, 58, 237],
  [8, 145, 178],
];

function paint(img: Uint8Array, x: number, y: number, color: Rgb, width: number): void {
  if (x < 0 || y < 0 || x >= width) return;
  const index = (y * width + x) * 3;
  img[index] = color[0];
  img[index + 1] = color[1];
  img[index + 2] = color[2];
}

function fillRect(
  img: Uint8Array,
  x: number,
  y: number,
  w: number,
  h: number,
  color: Rgb,
  width: number,
): void {
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      paint(img, x + dx, y + dy, color, width);
    }
  }
}

function line(
  img: Uint8Array,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: Rgb,
  width: number,
): void {
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  let x = x0;
  let y = y0;
  for (;;) {
    fillRect(img, x - 1, y - 1, 3, 3, color, width);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      x += sx;
    }
    if (e2 < dx) {
      err += dx;
      y += sy;
    }
  }
}

function fillPieSlice(
  img: Uint8Array,
  cx: number,
  cy: number,
  r: number,
  a0: number,
  a1: number,
  color: Rgb,
  width: number,
  height: number,
): void {
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy > r * r) continue;
      let angle = Math.atan2(dy, dx);
      while (angle < a0) angle += Math.PI * 2;
      while (angle >= a1) angle -= Math.PI * 2;
      if (angle >= a0 && angle < a1) paint(img, x, y, color, width);
    }
  }
}

export function renderTabularPNG(table: TabularTable, options: { plot: TabularPlot }): Uint8Array {
  const { labels, values } = aggregateRows(table);
  const height = chartHeight(labels.length);
  const width = 640;
  const img = new Uint8Array(width * height * 3);
  for (let i = 0; i < img.length; i += 3) {
    img[i] = 255;
    img[i + 1] = 255;
    img[i + 2] = 255;
  }
  const max = Math.max(1, ...values);
  if (options.plot === 'bar') {
    values.forEach((v, i) => {
      const barW = Math.round((v / max) * 420);
      const y = 40 + i * 40;
      fillRect(img, 180, y, barW, 24, PALETTE[i % PALETTE.length], width);
    });
  } else if (options.plot === 'line') {
    const plotW = 420;
    const plotH = height - 120;
    const originX = 100;
    const originY = height - 60;
    const stepX = values.length > 1 ? plotW / (values.length - 1) : 0;
    const points = values.map((v, i) => ({
      x: Math.round(originX + i * stepX),
      y: Math.round(originY - (v / max) * plotH),
    }));
    for (let i = 1; i < points.length; i++)
      line(img, points[i - 1].x, points[i - 1].y, points[i].x, points[i].y, PALETTE[0], width);
    for (const p of points) fillRect(img, p.x - 3, p.y - 3, 7, 7, PALETTE[0], width);
    void labels;
  } else {
    const cx = 320;
    const cy = Math.round(height / 2);
    const r = Math.min(130, cy - 40);
    const total = values.reduce((a, b) => a + b, 0) || 1;
    let angle = -Math.PI / 2;
    for (let i = 0; i < values.length; i++) {
      const slice = (values[i] / total) * Math.PI * 2;
      fillPieSlice(
        img,
        cx,
        cy,
        r,
        angle,
        angle + slice,
        PALETTE[i % PALETTE.length],
        width,
        height,
      );
      angle += slice;
    }
  }
  return encodePng(width, height, img);
}
