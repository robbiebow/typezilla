'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export interface ConditionRow {
  field: string;
  operator: string;
  value: string;
}

export interface AdvancedSearchFormProps {
  fields: readonly string[];
  operators: readonly string[];
  historyFields: { name: string; label: string }[];
  savedSearches: { id: number; name: string; chart: unknown }[];
  labels: {
    heading: string;
    quickSearch: string;
    addOrCondition: string;
    addAndGroup: string;
    history: string;
    historyNote: string;
    savedSearch: string;
    none: string;
    field: string;
    operator: string;
    value: string;
    search: string;
  };
}

const EMPTY_ROW: ConditionRow = { field: 'summary', operator: 'contains', value: '' };

/**
 * The advanced search form (`query.cgi`): a quicksearch input, a set of
 * condition rows combined with OR/AND, the history panel and the saved-search
 * shortcut. Submits the standard `chart` / `quicksearch` / `savedSearchId`
 * parameters back to this page.
 */
export function AdvancedSearchForm({
  fields,
  operators,
  historyFields,
  savedSearches,
  labels,
}: AdvancedSearchFormProps) {
  const router = useRouter();
  const fieldLabel = (n: number) => labels.field.replace('{n}', String(n));
  const operatorLabel = (n: number) => labels.operator.replace('{n}', String(n));
  const valueLabel = (n: number) => labels.value.replace('{n}', String(n));
  const [quicksearch, setQuicksearch] = useState('');
  const [groups, setGroups] = useState<ConditionRow[][]>([[{ ...EMPTY_ROW }]]);
  const [savedSearchId, setSavedSearchId] = useState('');

  const updateRow = (groupIndex: number, rowIndex: number, patch: Partial<ConditionRow>) => {
    setGroups((prev) =>
      prev.map((group, gi) =>
        gi === groupIndex
          ? group.map((row, ri) => (ri === rowIndex ? { ...row, ...patch } : row))
          : group,
      ),
    );
  };

  const addOrCondition = () => {
    setGroups((prev) => {
      const lastIndex = prev.length - 1;
      return prev.map((group, gi) => (gi === lastIndex ? [...group, { ...EMPTY_ROW }] : group));
    });
    setSavedSearchId('');
  };

  const addAndGroup = () => {
    setGroups((prev) => [...prev, [{ ...EMPTY_ROW }]]);
    setSavedSearchId('');
  };

  const selectSavedSearch = (id: string) => {
    setSavedSearchId(id);
    if (!id) return;
    const search = savedSearches.find((s) => String(s.id) === id);
    const chart = search?.chart as
      | { field: string; operator: string; value: string }[][]
      | undefined;
    if (!Array.isArray(chart) || chart.length === 0 || !Array.isArray(chart[0])) return;
    const rows = chart[0].map((c) => ({
      field: c.field,
      operator: c.operator,
      value: typeof c.value === 'boolean' ? String(c.value) : c.value,
    }));
    setGroups([rows.length > 0 ? rows : [{ ...EMPTY_ROW }]]);
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const term = quicksearch.trim();
    if (term) {
      router.push(`/search?quicksearch=${encodeURIComponent(term)}`);
      return;
    }
    if (savedSearchId) {
      router.push(`/search?savedSearchId=${encodeURIComponent(savedSearchId)}`);
      return;
    }
    const chart = groups
      .map((group) =>
        group
          .filter((row) => row.value.trim() !== '')
          .map((row) => ({ field: row.field, operator: row.operator, value: row.value.trim() })),
      )
      .filter((group) => group.length > 0);
    if (chart.length === 0) return;
    router.push(`/search?chart=${encodeURIComponent(JSON.stringify(chart))}`);
  };

  let rowNumber = 0;
  const rows = groups.map((group, gi) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: groups are index-addressed by design; keys are only stable within render
    <fieldset key={`group-${gi}`} className="condition-group">
      {group.map((row, ri) => {
        rowNumber += 1;
        const n = rowNumber;
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: row index is stable within render
          <span key={`row-${gi}-${ri}`} className="condition-row">
            <label>
              {fieldLabel(n)}{' '}
              <select
                value={row.field}
                onChange={(e) => updateRow(gi, ri, { field: e.target.value })}
              >
                {fields.map((field) => (
                  <option key={field} value={field}>
                    {field}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {operatorLabel(n)}{' '}
              <select
                value={row.operator}
                onChange={(e) => updateRow(gi, ri, { operator: e.target.value })}
              >
                {operators.map((operator) => (
                  <option key={operator} value={operator}>
                    {operator}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {valueLabel(n)}{' '}
              <input
                value={row.value}
                onChange={(e) => updateRow(gi, ri, { value: e.target.value })}
              />
            </label>
          </span>
        );
      })}
    </fieldset>
  ));

  return (
    <>
      <form method="get" action="/search" onSubmit={submit} aria-label={labels.heading}>
        <label>
          {labels.quickSearch}{' '}
          <input
            type="search"
            value={quicksearch}
            onChange={(e) => setQuicksearch(e.target.value)}
          />
        </label>
        <label>
          {labels.savedSearch}{' '}
          <select value={savedSearchId} onChange={(e) => selectSavedSearch(e.target.value)}>
            <option value="">{labels.none}</option>
            {savedSearches.map((search) => (
              <option key={search.id} value={search.id}>
                {search.name}
              </option>
            ))}
          </select>
        </label>
        <div className="condition-groups">{rows}</div>
        <button type="button" onClick={addOrCondition}>
          {labels.addOrCondition}
        </button>{' '}
        <button type="button" onClick={addAndGroup}>
          {labels.addAndGroup}
        </button>{' '}
        <button type="submit">{labels.search}</button>
      </form>
      <fieldset className="history" aria-label={labels.history}>
        <legend>{labels.history}</legend>
        <ul>
          {historyFields.map((field) => (
            <li key={field.name}>{field.label}</li>
          ))}
        </ul>
        <p className="history-note">{labels.historyNote}</p>
      </fieldset>
    </>
  );
}
