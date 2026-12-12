'use client';

import { COLUMNS } from '@typezilla/shared';
import { useState } from 'react';

/**
 * Column chooser for the bug list. It submits one comma-separated `columns`
 * value because duplicate GET parameters are collapsed before the page reads
 * them. The count updates live; Search applies the selection.
 */
export function ColumnPicker({
  selected,
  labels,
  title,
  hint,
}: {
  selected: string[];
  labels: Record<string, string>;
  title: string;
  hint: string;
}) {
  const [columns, setColumns] = useState(selected);
  const selectedSet = new Set(columns);

  const toggle = (column: string, checked: boolean) => {
    setColumns((current) => {
      const next = new Set(current);
      if (checked) next.add(column);
      else next.delete(column);
      return COLUMNS.filter((candidate) => next.has(candidate));
    });
  };

  return (
    <details className="column-picker">
      <summary className="column-picker-trigger">
        <span>{title}</span>
        <span className="column-picker-count" aria-hidden="true">
          {columns.length}/{COLUMNS.length}
        </span>
      </summary>
      <fieldset className="column-picker-panel">
        <legend>{title}</legend>
        <p className="column-picker-hint">{hint}</p>
        <input type="hidden" name="columns" value={columns.join(',')} readOnly />
        <div className="column-picker-options">
          {COLUMNS.map((column) => (
            <label key={column}>
              <input
                type="checkbox"
                value={column}
                aria-label={`${labels[column] ?? column}, ${title}`}
                checked={selectedSet.has(column)}
                onChange={(event) => toggle(column, event.target.checked)}
              />
              <span>{labels[column] ?? column}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </details>
  );
}
