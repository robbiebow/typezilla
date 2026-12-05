import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth';
import { getUserGroupIds, getVisibleProductIds } from '../../repositories/permissionRepository';
import { isTimeTrackingMember } from '../../repositories/timeTrackingRepository';
import { listSavedSearches } from '../../repositories/savedSearchRepository';
import { prisma } from '../../db';

const STANDARD_OPERATORS = [
  'equals',
  'notequals',
  'casesubstring',
  'substring',
  'notsubstring',
  'regexp',
  'notregexp',
  'lessthan',
  'lessthaneq',
  'greaterthan',
  'greaterthaneq',
  'anyexact',
  'anywordssubstr',
  'allwordssubstr',
  'nowordssubstr',
  'anywords',
  'allwords',
  'nowords',
  'changedbefore',
  'changedafter',
  'changedfrom',
  'changedto',
  'changedby',
  'isempty',
  'isnotempty',
] as const;

/** The complete advanced field set (Bugzilla 5.2 Search.pm vocabulary). */
const ADVANCED_FIELDS: { name: string; label: string }[] = [
  { name: 'summary', label: 'Summary' },
  { name: 'comment', label: 'Comment' },
  { name: 'product', label: 'Product' },
  { name: 'component', label: 'Component' },
  { name: 'version', label: 'Version' },
  { name: 'status', label: 'Status' },
  { name: 'resolution', label: 'Resolution' },
  { name: 'severity', label: 'Severity' },
  { name: 'priority', label: 'Priority' },
  { name: 'platform', label: 'Platform' },
  { name: 'os', label: 'OS' },
  { name: 'assigned_to', label: 'Assigned To' },
  { name: 'reporter', label: 'Reporter' },
  { name: 'qa_contact', label: 'QA Contact' },
  { name: 'cc', label: 'CC' },
  { name: 'alias', label: 'Alias' },
  { name: 'whiteboard', label: 'Status Whiteboard' },
  { name: 'target_milestone', label: 'Target Milestone' },
  { name: 'keywords', label: 'Keywords' },
  { name: 'bug_id', label: 'Bug ID' },
  { name: 'creation_ts', label: 'Creation Timestamp' },
  { name: 'delta_ts', label: 'Delta Timestamp' },
  { name: 'deadline', label: 'Deadline' },
  { name: 'votes', label: 'Votes' },
  { name: 'estimatedTime', label: 'Estimated Time' },
  { name: 'remainingTime', label: 'Remaining Time' },
  { name: 'actualTime', label: 'Actual Time' },
  { name: 'flag', label: 'Flag' },
  { name: 'requestee', label: 'Requestee' },
  { name: 'setter', label: 'Setter' },
  { name: 'attachmentDescription', label: 'Attachment Description' },
  { name: 'attachmentData', label: 'Attachment Data' },
  { name: 'attachmentMimeType', label: 'Attachment Mime Type' },
  { name: 'blocked', label: 'Blocked' },
  { name: 'dependson', label: 'Depends On' },
  { name: 'see_also', label: 'See Also' },
];

/** Values served per field name; only active administrable choices, sorted by sortkey. */
const SERVED_VALUE_FIELDS = ['status', 'resolution', 'severity', 'priority', 'platform', 'os'];

const historyFieldsForOutsider = [
  { name: '[Bug creation]', label: '[Bug creation]' },
  { name: 'summary', label: 'Summary' },
  { name: 'status', label: 'Status' },
  { name: 'assigned_to', label: 'Assigned To' },
];

const TIME_HISTORY_FIELDS = [
  { name: 'estimatedTime', label: 'Estimated Time' },
  { name: 'remainingTime', label: 'Remaining Time' },
  { name: 'actualTime', label: 'Actual Time' },
  { name: 'deadline', label: 'Deadline' },
];

/**
 * Advanced-search metadata (`query.cgi`): GET /rest/search/meta.
 * Returns `{ fields, historyFields, products, values, savedSearches }`, all
 * authenticated and visibility-filtered.
 */
const searchMetaRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', requireAuth);

  app.get('/rest/search/meta', { schema: { hide: true } }, async (request) => {
    const userId = request.user!.id;
    const [visibleProductIds, savedSearches, fieldValues, groupIds] = await Promise.all([
      getVisibleProductIds(userId),
      listSavedSearches(userId),
      prisma.fieldValue.findMany({
        where: { isActive: true, field: { in: SERVED_VALUE_FIELDS } },
        orderBy: { sortkey: 'asc' },
      }),
      getUserGroupIds(userId),
    ]);
    // Time history is gated on the `timetrackinggroup` group; the group named
    // 'timetrackinggroup' is the canonical alias (fixtures and admin docs use it).
    const canonicalTimeGroup = await prisma.group.findUnique({
      where: { name: 'timetrackinggroup' },
    });
    const isTimeMember =
      (await isTimeTrackingMember(userId)) ||
      (canonicalTimeGroup !== null && groupIds.includes(canonicalTimeGroup.id));

    const products = (
      await prisma.product.findMany({
        where: { id: { in: visibleProductIds } },
        orderBy: { id: 'asc' },
        include: {
          components: { where: { isActive: true }, orderBy: { sortKey: 'asc' } },
          versions: { where: { isActive: true }, orderBy: { sortKey: 'asc' } },
          milestones: { where: { isActive: true }, orderBy: { sortKey: 'asc' } },
        },
      })
    ).map((product) => ({
      id: product.id,
      name: product.name,
      components: product.components.map((component) => ({
        id: component.id,
        name: component.name,
      })),
      versions: product.versions.map((version) => ({
        id: version.id,
        name: version.name,
      })),
      milestones: product.milestones.map((milestone) => ({
        id: milestone.id,
        name: milestone.name,
      })),
    }));

    const values: Record<string, string[]> = {};
    for (const field of SERVED_VALUE_FIELDS) {
      values[field] = fieldValues.filter((v) => v.field === field).map((v) => v.value);
    }

    const historyFields = isTimeMember
      ? [...historyFieldsForOutsider, ...TIME_HISTORY_FIELDS]
      : historyFieldsForOutsider;

    const saved = savedSearches.map((search) => ({
      id: search.id,
      name: search.name,
      chart: search.chart,
    }));

    return {
      fields: ADVANCED_FIELDS.map((field) => ({
        name: field.name,
        label: field.label,
        operators: [...STANDARD_OPERATORS],
      })),
      historyFields,
      products,
      values,
      savedSearches: saved,
    };
  });
};

export default searchMetaRoutes;
