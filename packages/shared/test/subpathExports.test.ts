import { describe, expect, it } from 'vitest';
import * as featureI18n from '@typezilla/shared/i18n';
import * as featurePermissions from '@typezilla/shared/permissions';
import * as featureSearch from '@typezilla/shared/search';
import * as featureVotes from '@typezilla/shared/votes';
import * as featureWorkflow from '@typezilla/shared/workflow';
import * as featureXml from '@typezilla/shared/import/xml';
import * as featureCadence from '@typezilla/shared/whine/cadence';
import * as featureSeeAlso from '@typezilla/shared/seeAlso';
import * as featurePatch from '@typezilla/shared/patch';

/**
 * Contract for the per-feature subpath exports seam: every top-level module
 * of `@typezilla/shared` is importable as `@typezilla/shared/<feature>`
 * without breaking the root `@typezilla/shared` import (covered by every
 * other test in this suite).
 */
describe('@typezilla/shared per-feature subpath exports', () => {
  it.each([
    ['i18n', featureI18n],
    ['permissions', featurePermissions],
    ['search', featureSearch],
    ['votes', featureVotes],
    ['workflow', featureWorkflow],
    ['import/xml', featureXml],
    ['whine/cadence', featureCadence],
    ['seeAlso', featureSeeAlso],
    ['patch', featurePatch],
  ])('%s resolves and exports its public surface', (_name, mod) => {
    expect(Object.keys(mod).length).toBeGreaterThan(0);
  });

  it('subpath and root exports resolve to the same bindings', async () => {
    const root = await import('@typezilla/shared');
    expect(featureI18n.t).toBe(root.t);
    expect(featureWorkflow.BugStatus).toBe(root.BugStatus);
    expect(featureSeeAlso.normalizeSeeAlsoUrl).toBe(root.normalizeSeeAlsoUrl);
    expect(featurePatch.parsePatch).toBe(root.parsePatch);
  });
});
