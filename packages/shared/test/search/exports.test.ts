import { describe, expect, it } from 'vitest';
import * as shared from '../../src';

describe('shared barrel', () => {
  it.each(['parseQuickSearch', 'compileChart', 'bugsToCSV'])('exports function %s', (name) => {
    expect(typeof (shared as Record<string, unknown>)[name]).toBe('function');
  });

  it('exports booleanChartSchema', () => {
    expect((shared as Record<string, unknown>).booleanChartSchema).toBeDefined();
  });
});
