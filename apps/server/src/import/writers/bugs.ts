import { foldEmail } from '../transform/email';
import { mapActivity, type ActivityRow } from '../transform/activity';
import { mapBug, type BugRow } from '../transform/bug';
import { mapComment, type CommentRow } from '../transform/comment';
import type { CustomValuePlan } from './customFields';
import { loadMap, type WriterContext } from './context';

export interface BugBatchInput {
  bugs: BugRow[];
  comments: CommentRow[];
  cc: { bug_id: number; who: number }[];
  keywords: { bug_id: number; keywordid: number }[];
  activity: ActivityRow[];
  /** M3: typed custom-field values (planCustomFields), written in the batch transaction. */
  customValues?: CustomValuePlan[];
  lookups: {
    userEmail(id: number): string | null;
    fieldName(id: number): string | undefined;
    importedCustomFields?: ReadonlySet<string>;
  };
}

export async function writeBugBatch(
  ctx: WriterContext,
  input: BugBatchInput,
): Promise<{ written: number; skipped: number }> {
  const { prisma, report } = ctx;
  const warn = report.warn.bind(report);

  const mappedBugs = await loadMap(prisma, 'bug');
  const fresh = input.bugs.filter((b) => !mappedBugs.has(b.bug_id));
  const skipped = input.bugs.length - fresh.length;
  report.skipped('bug', skipped);
  if (fresh.length === 0) return { written: 0, skipped };

  const ids = new Set(fresh.map((b) => b.bug_id));
  const products = await loadMap(prisma, 'product');
  const components = await loadMap(prisma, 'component');
  const keywords = await loadMap(prisma, 'keyword');
  const versions = new Map<string, number>();
  for (const v of await prisma.version.findMany()) versions.set(`${v.productId}:${v.name}`, v.id);
  const milestones = new Map<string, number>();
  for (const m of await prisma.milestone.findMany()) milestones.set(`${m.productId}:${m.name}`, m.id);

  const lookups = {
    userEmail: input.lookups.userEmail,
    productId: (id: number) => products.get(id) ?? null,
    componentId: (id: number) => components.get(id) ?? null,
    versionId: (productId: number, name: string) => versions.get(`${productId}:${name}`) ?? null,
    milestoneId: (productId: number, name: string) => milestones.get(`${productId}:${name}`) ?? null,
  };

  const bugs = fresh.map((b) => mapBug(b, lookups, warn));
  const comments = input.comments.filter((c) => ids.has(c.bug_id)).map((c) => mapComment(c, input.lookups));
  const ccs = new Map<string, { bugId: number; email: string }>();
  for (const row of input.cc.filter((c) => ids.has(c.bug_id))) {
    const email = input.lookups.userEmail(row.who);
    if (email === null) continue;
    ccs.set(`${row.bug_id}:${foldEmail(email)}`, { bugId: row.bug_id, email: foldEmail(email) });
  }
  const bugKeywords = input.keywords
    .filter((k) => ids.has(k.bug_id))
    .map((k) => ({ bugId: k.bug_id, keywordId: keywords.get(k.keywordid) }))
    .filter((k): k is { bugId: number; keywordId: number } => k.keywordId !== undefined);
  const activity = input.activity.filter((a) => ids.has(a.bug_id)).map((a) => mapActivity(a, input.lookups, warn));

  const customValues = await buildCustomValues(prisma, input.customValues ?? [], ids);

  await prisma.$transaction(
    async (tx) => {
      await tx.bug.createMany({ data: bugs as never });
      await tx.bugComment.createMany({
        data: comments.map((c) => ({ ...c, authorEmail: c.authorEmail as string })),
      });
      await tx.bugCc.createMany({ data: [...ccs.values()] });
      await tx.bugKeyword.createMany({ data: bugKeywords });
      await tx.bugActivity.createMany({
        data: activity.map((a) => ({ ...a, actorEmail: a.actorEmail as string })),
      });
      await tx.bugCustomValue.createMany({ data: customValues });
      await tx.importMap.createMany({
        data: [
          ...bugs.map((b) => ({ entity: 'bug', sourceId: b.id, targetId: b.id })),
          ...comments.map((c) => ({ entity: 'comment', sourceId: c.id, targetId: c.id })),
        ],
      });
    },
    { timeout: 120_000 },
  );

  report.written('bug', bugs.length);
  report.written('comment', comments.length);
  report.written('cc', ccs.size);
  report.written('bugKeyword', bugKeywords.length);
  report.written('activity', activity.length);
  report.written('customFieldValue', customValues.length);
  return { written: bugs.length, skipped };
}

/** Maps planned custom-field values to typed BugCustomValue rows for the bugs in the batch. */
async function buildCustomValues(
  prisma: WriterContext['prisma'],
  planned: CustomValuePlan[],
  ids: Set<number>,
): Promise<{ bugId: number; fieldId: number; value?: string; valueText?: string; valueDate?: Date; optionId?: number }[]> {
  const wanted = planned.filter((v) => ids.has(v.bugId));
  if (wanted.length === 0) return [];
  const fields = await prisma.customField.findMany({
    where: { name: { in: [...new Set(wanted.map((v) => v.field))] } },
    include: { options: true },
  });
  const byName = new Map(fields.map((f) => [f.name, f]));
  const rows: { bugId: number; fieldId: number; value?: string; valueText?: string; valueDate?: Date; optionId?: number }[] = [];
  for (const v of wanted) {
    const field = byName.get(v.field);
    if (!field) continue;
    const row = { bugId: v.bugId, fieldId: field.id };
    if (field.type === 'TEXT') rows.push({ ...row, valueText: v.value });
    else if (field.type === 'BOOLEAN') rows.push({ ...row, value: v.value });
    else if (field.type === 'DATE') rows.push({ ...row, valueDate: new Date(`${v.value}T00:00:00.000Z`) });
    else {
      const option = field.options.find((o) => o.value === v.value);
      if (option) rows.push({ ...row, optionId: option.id });
    }
  }
  return rows;
}
