import { readFileSync } from 'node:fs';
import { parseBugzillaDtdXml, type BugzillaDtdBug } from '@typezilla/shared';
import type { prisma as prismaClient } from '../db';
import { SOURCE_COLUMNS } from './source/columns';
import type { SchemaInfo, SourceReader, SourceRow } from './source/reader';

/** One reader-side warning, surfaced via the report/stderr next to the import. */
export type DtdWarning = { code: string; entity: string; sourceId: number; message: string };

/** Bugzilla 5.2 numeric time fields are decimal strings; the target stores canonical 2-decimal. */
const decimal2 = (value: string | null | undefined): string | undefined => {
  if (value === null || value === undefined) return undefined;
  const trimmed = value.trim();
  if (trimmed === '') return undefined;
  const n = Number(trimmed);
  if (!Number.isFinite(n)) return trimmed; // leave unparseable values verbatim
  return n.toFixed(2);
};

type Prisma = typeof prismaClient;

/** A bug with every name resolved to the target database's ids. */
interface ResolvedFlag {
  id: number; // numeric source flag id
  typeId: number; // target flag type id
  status: string;
  setterId: number;
  requesteeId: number | null;
  creationDate: Date;
  modificationDate: Date;
  attachId: number | null;
}

interface ResolvedComment {
  id: number;
  authorId: number;
  when: Date;
  text: string;
  isPrivate: boolean;
  workTime: string | null;
  attachId: number | null;
}

interface ResolvedAttachment {
  id: number;
  date: Date;
  deltaTs: Date;
  description: string;
  filename: string;
  mimeType: string;
  isObsolete: boolean;
  isPrivate: boolean;
  isPatch: boolean;
  authorId: number;
  flags: ResolvedFlag[];
}

interface ResolvedBug {
  bug: BugzillaDtdBug;
  alias: string | null;
  productId: number;
  classificationId: number;
  componentId: number;
  reporterId: number;
  assigneeId: number | null;
  qaContactId: number | null;
  keywords: { name: string; id: number }[];
  cc: number[];
  groups: { id: number; name: string }[];
  flags: ResolvedFlag[];
  comments: ResolvedComment[];
  attachments: ResolvedAttachment[];
}

/**
 * DTD-backed SourceReader for `--from-xml` (Bugzilla 5.2 DTD export).
 *
 * A 5.2 DTD XML export is a name/email-keyed document; the M2 writers consume
 * target-id-keyed rows. This reader resolves every name/email/product/component/version/keyword/
 * flagtype/group against the target database ONCE in `open()` and serves synthetic rows whose
 * product/component/version/classification/profile ids are the TARGET ids (so the ImportMap records
 * identity mappings); source bug/comment/attachment/flag ids are preserved so idempotent reruns
 * skip via ImportMap. Attachment blobs come from the decoded `<data>` elements.
 *
 * Unknown users fall back to the document exporter (which must exist); unknown keywords, groups
 * and flag types (and the flag rows that need them) are skipped with a warning; unknown
 * products/components throw a clear error naming them.
 */
export class DtdXmlSourceReader implements SourceReader {
  #path: string;
  #prisma: Prisma;
  /** Warnings collected during open() and the first table reads; surfaced next to the report. */
  readonly warnings: DtdWarning[] = [];
  #bugs: ResolvedBug[] = [];
  #blobs = new Map<number, Buffer>();
  /** Target ids by person email; used by the `profiles` table. */
  #people = new Map<number, { email: string; name: string | null }>();
  #exporterId = 0;
  #exporterEmail = '';

  constructor(path: string, prisma: Prisma) {
    this.#path = path;
    this.#prisma = prisma;
  }

  async open(): Promise<void> {
    const text = readFileSync(this.#path, 'utf8');
    const doc = parseBugzillaDtdXml(text);
    const valid = doc.bugs.filter((b) => !(b as { error?: string | null }).error);

    const exporterEmail = (doc.exporter ?? doc.maintainer).trim().toLowerCase();
    const exporter = await this.#prisma.user.findUnique({ where: { email: exporterEmail } });
    if (!exporter) {
      throw new Error(
        `Unknown exporter '${exporterEmail}': the document exporter must exist in the target database`,
      );
    }
    this.#exporterId = exporter.id;
    this.#exporterEmail = exporter.email;
    this.#people.set(exporter.id, { email: exporter.email, name: null });

    // --- resolve users (fall back to the exporter for unknown addresses) --------------------
    const userByEmail = new Map<string, number>();
    userByEmail.set(this.#exporterEmail, exporter.id);
    const register = async (email: string, name: string | null = null): Promise<number> => {
      const key = email.trim().toLowerCase();
      const cached = userByEmail.get(key);
      if (cached !== undefined) {
        if (name) this.#people.set(cached, { email: key, name });
        return cached;
      }
      const found = await this.#prisma.user.findUnique({ where: { email: key } });
      if (found) {
        userByEmail.set(key, found.id);
        this.#people.set(found.id, { email: found.email, name });
        return found.id;
      }
      this.warnings.push({
        code: 'USER_UNKNOWN',
        entity: 'user',
        sourceId: 0,
        message: `Unknown user '${key}'; falling back to the document exporter (${this.#exporterEmail})`,
      });
      userByEmail.set(key, exporter.id);
      this.#people.set(exporter.id, { email: this.#exporterEmail, name: null });
      return exporter.id;
    };

    for (const bug of valid) {
      await register(bug.reporter.email, bug.reporter.name);
      await register(bug.assignedTo.email, bug.assignedTo.name);
      if (bug.qaContact) await register(bug.qaContact.email, bug.qaContact.name);
      for (const c of bug.cc) await register(c.email, c.name);
      for (const c of bug.comments) await register(c.author.email, c.author.name);
      for (const a of bug.attachments) {
        await register(a.attacher.email, a.attacher.name);
        for (const f of a.flags) {
          await register(f.setter.email, f.setter.name);
          if (f.requestee) await register(f.requestee.email, f.requestee.name);
        }
      }
      for (const f of bug.flags) {
        await register(f.setter.email, f.setter.name);
        if (f.requestee) await register(f.requestee.email, f.requestee.name);
      }
    }

    // --- resolve products (unknown product = clear failure) ---------------------------------
    const productNames = [...new Set(valid.map((b) => b.product))];
    const products = new Map<string, { id: number; classificationId: number }>();
    for (const name of productNames) {
      const row = await this.#prisma.product.findUnique({
        where: { name },
        include: { classification: true },
      });
      if (!row)
        throw new Error(
          `Unknown product '${name}' (bug ${valid.find((b) => b.product === name)?.bugId ?? '?'})`,
        );
      products.set(name, { id: row.id, classificationId: row.classificationId });
    }

    // --- resolve components (unknown component = clear failure) ------------------------------
    const componentIds = new Map<string, number>();
    for (const bug of valid) {
      const product = products.get(bug.product)!;
      const key = `${bug.product}/${bug.component}`;
      if (componentIds.has(key)) continue;
      const row = await this.#prisma.component.findUnique({
        where: { productId_name: { productId: product.id, name: bug.component } },
      });
      if (!row)
        throw new Error(`Unknown component '${bug.component}' for product '${bug.product}'`);
      componentIds.set(key, row.id);
    }

    // --- resolve keywords (unknown keyword = skip + warn) -----------------------------------
    const keywordIds = new Map<string, number>();
    for (const name of new Set(valid.flatMap((b) => b.keywords))) {
      const row = await this.#prisma.keyword.findUnique({ where: { name } });
      if (!row) {
        this.warnings.push({
          code: 'KEYWORD_UNKNOWN',
          entity: 'keyword',
          sourceId: 0,
          message: `Unknown keyword '${name}'; not imported`,
        });
        continue;
      }
      keywordIds.set(name, row.id);
    }

    // --- resolve flag types (unknown flag type = skip + warn) --------------------------------
    const flagTypeIds = new Map<string, number>();
    for (const name of new Set(
      valid.flatMap((b) =>
        [...b.flags, ...b.attachments.flatMap((a) => a.flags)].map((f) => f.name),
      ),
    )) {
      const row = await this.#prisma.flagType.findUnique({ where: { name } });
      if (!row) {
        this.warnings.push({
          code: 'FLAGTYPE_UNKNOWN',
          entity: 'flagtype',
          sourceId: 0,
          message: `Unknown flag type '${name}'; not imported`,
        });
        continue;
      }
      flagTypeIds.set(name, row.id);
    }

    // --- resolve groups (unknown group = skip + warn) ----------------------------------------
    const groupIds = new Map<string, number>();
    for (const name of new Set(valid.flatMap((b) => b.groups.map((g) => g.name)))) {
      const row = await this.#prisma.group.findUnique({ where: { name } });
      if (!row) {
        this.warnings.push({
          code: 'GROUP_UNKNOWN',
          entity: 'group',
          sourceId: 0,
          message: `Unknown group '${name}'; not imported`,
        });
        continue;
      }
      groupIds.set(name, row.id);
    }

    const resolveFlag = async (
      flag: BugzillaDtdBug['flags'][number],
      dates: { creationDate: Date; modificationDate: Date },
      attachId: number | null,
      owner: string,
    ): Promise<ResolvedFlag | null> => {
      const typeId = flagTypeIds.get(flag.name);
      if (typeId === undefined) return null; // unknown type: warned above, row skipped
      const numericId = Number(flag.id);
      if (!Number.isInteger(numericId)) {
        this.warnings.push({
          code: 'FLAG_ID_INVALID',
          entity: 'flag',
          sourceId: 0,
          message: `Flag id '${flag.id}' on ${owner} is not a number; not imported`,
        });
        return null;
      }
      return {
        id: numericId,
        typeId,
        status: flag.status,
        setterId: await register(flag.setter.email, flag.setter.name),
        requesteeId: flag.requestee
          ? await register(flag.requestee.email, flag.requestee.name)
          : null,
        ...dates,
        attachId,
      };
    };

    // --- resolve each bug ---------------------------------------------------------------------
    const bugs: ResolvedBug[] = [];
    for (const bug of valid) {
      const product = products.get(bug.product)!;
      const componentId = componentIds.get(`${bug.product}/${bug.component}`)!;
      const keywords = bug.keywords
        .map((name) => ({ name, id: keywordIds.get(name) }))
        .filter((k): k is { name: string; id: number } => k.id !== undefined);
      const groups = bug.groups
        .map((g) => ({ name: g.name, id: groupIds.get(g.name) }))
        .filter((g): g is { name: string; id: number } => g.id !== undefined);
      const comments: ResolvedComment[] = [];
      for (const comment of bug.comments) {
        comments.push({
          id: comment.id,
          authorId: await register(comment.author.email, comment.author.name),
          when: comment.when,
          text: comment.text,
          isPrivate: comment.isPrivate,
          workTime: comment.workTime,
          attachId: comment.attachId,
        });
      }
      const attachments: ResolvedAttachment[] = [];
      for (const att of bug.attachments) {
        const attFlags: ResolvedFlag[] = [];
        for (const flag of att.flags) {
          const resolved = await resolveFlag(
            flag,
            { creationDate: att.date, modificationDate: att.deltaTs },
            att.id,
            `attachment ${att.id}`,
          );
          if (resolved !== null) attFlags.push(resolved);
        }
        attachments.push({
          id: att.id,
          date: att.date,
          deltaTs: att.deltaTs,
          description: att.description,
          filename: att.filename,
          mimeType: att.mimeType,
          isObsolete: att.isObsolete,
          isPrivate: att.isPrivate,
          isPatch: att.isPatch,
          authorId: await register(att.attacher.email, att.attacher.name),
          flags: attFlags,
        });
      }
      const bugFlags: ResolvedFlag[] = [];
      for (const flag of bug.flags) {
        const resolved = await resolveFlag(
          flag,
          { creationDate: bug.deltaTs, modificationDate: bug.deltaTs },
          null,
          `bug ${bug.bugId}`,
        );
        if (resolved !== null) bugFlags.push(resolved);
      }
      bugs.push({
        bug,
        alias: bug.alias[0] ?? null,
        productId: product.id,
        classificationId: product.classificationId,
        componentId,
        reporterId: await register(bug.reporter.email, bug.reporter.name),
        assigneeId: bug.assignedTo
          ? await register(bug.assignedTo.email, bug.assignedTo.name)
          : null,
        qaContactId: bug.qaContact ? await register(bug.qaContact.email, bug.qaContact.name) : null,
        keywords,
        cc: await Promise.all(bug.cc.map((c) => register(c.email, c.name))),
        groups,
        flags: bugFlags,
        comments,
        attachments,
      });
    }

    this.#bugs = bugs;
    this.#blobs.clear();
    for (const resolved of bugs) {
      const dtd = doc.bugs.find((b) => b.bugId === resolved.bug.bugId);
      for (const att of resolved.attachments) {
        const data = dtd?.attachments.find((a) => a.id === att.id)?.data ?? null;
        if (data) this.#blobs.set(att.id, data);
      }
    }
  }

  close(): Promise<void> {
    return Promise.resolve();
  }

  async hasTable(table: string): Promise<boolean> {
    return [
      'profiles',
      'classifications',
      'products',
      'components',
      'versions',
      'milestones',
      'keyworddefs',
      'flagtypes',
      'groups',
      'bugs',
      'longdescs',
      'attachments',
      'flags',
      'cc',
      'keywords',
      'dependencies',
      'duplicates',
      'bug_group_map',
      'bug_see_also',
      'bugs_aliases',
    ].includes(table);
  }

  async *readTable(table: string): AsyncIterable<SourceRow> {
    switch (table) {
      case 'profiles':
        yield* this.#profiles();
        break;
      case 'classifications':
        yield* this.#classifications();
        break;
      case 'products':
        yield* this.#products();
        break;
      case 'components':
        yield* this.#components();
        break;
      case 'versions':
        yield* this.#versions();
        break;
      case 'milestones':
        yield* this.#milestones();
        break;
      case 'keyworddefs':
        yield* this.#keywordDefs();
        break;
      case 'flagtypes':
        yield* this.#flagTypes();
        break;
      case 'groups':
        yield* this.#groups();
        break;
      case 'bugs':
        yield* this.#bugs_();
        break;
      case 'longdescs':
        yield* this.#comments();
        break;
      case 'attachments':
        yield* this.#attachments();
        break;
      case 'flags':
        yield* this.#flags();
        break;
      case 'cc':
        yield* this.#cc();
        break;
      case 'keywords':
        yield* this.#keywords();
        break;
      case 'dependencies':
        yield* this.#dependencies();
        break;
      case 'duplicates':
        yield* this.#duplicates();
        break;
      case 'bug_group_map':
        yield* this.#bugGroups();
        break;
      case 'bug_see_also':
        yield* this.#seeAlso();
        break;
      case 'bugs_aliases':
        yield* this.#aliases();
        break;
      default:
        break;
    }
  }

  async fetchBlob(attachId: number): Promise<Buffer | null> {
    return this.#blobs.get(attachId) ?? null;
  }

  async inspectSchema(): Promise<SchemaInfo> {
    const columns = Object.entries(SOURCE_COLUMNS).flatMap(([table, cols]) =>
      cols.map((column) => ({ table, column, charset: 'utf8' })),
    );
    return { columns, maxAllowedPacket: 256 * 1024 * 1024 };
  }

  // -- table row generators ------------------------------------------------------------------

  async *#profiles(): AsyncIterable<SourceRow> {
    for (const [id, person] of this.#people) {
      yield {
        userid: id,
        login_name: person.email,
        realname: person.name ?? '',
        disabledtext: null,
      };
    }
  }

  async *#classifications(): AsyncIterable<SourceRow> {
    const seen = new Set<number>();
    for (const resolved of this.#bugs) {
      if (seen.has(resolved.classificationId)) continue;
      seen.add(resolved.classificationId);
      const row = await this.#prisma.classification.findUnique({
        where: { id: resolved.classificationId },
      });
      if (!row) continue;
      yield { id: row.id, name: row.name, description: row.description, sortkey: row.sortKey };
    }
  }

  async *#products(): AsyncIterable<SourceRow> {
    const seen = new Set<number>();
    for (const resolved of this.#bugs) {
      if (seen.has(resolved.productId)) continue;
      seen.add(resolved.productId);
      const row = await this.#prisma.product.findUnique({ where: { id: resolved.productId } });
      if (!row) continue;
      yield { id: row.id, name: row.name, classification_id: row.classificationId };
    }
  }

  async *#components(): AsyncIterable<SourceRow> {
    const seen = new Set<number>();
    for (const resolved of this.#bugs) {
      if (seen.has(resolved.componentId)) continue;
      seen.add(resolved.componentId);
      yield {
        id: resolved.componentId,
        name: resolved.bug.component,
        product_id: resolved.productId,
        initialowner: this.#exporterId,
      };
    }
  }

  async *#versions(): AsyncIterable<SourceRow> {
    const seen = new Set<string>();
    for (const resolved of this.#bugs) {
      const key = `${resolved.productId}:${resolved.bug.version}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const row = await this.#prisma.version.findUnique({
        where: { productId_name: { productId: resolved.productId, name: resolved.bug.version } },
      });
      if (!row) continue;
      yield { id: row.id, value: row.name, product_id: row.productId };
    }
  }

  async *#milestones(): AsyncIterable<SourceRow> {
    const seen = new Set<string>();
    for (const resolved of this.#bugs) {
      const name = resolved.bug.targetMilestone;
      if (!name) continue;
      const key = `${resolved.productId}:${name}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const row = await this.#prisma.milestone.findUnique({
        where: { productId_name: { productId: resolved.productId, name } },
      });
      if (!row) continue;
      yield { id: row.id, value: row.name, product_id: row.productId };
    }
  }

  async *#keywordDefs(): AsyncIterable<SourceRow> {
    const seen = new Set<number>();
    for (const resolved of this.#bugs) {
      for (const k of resolved.keywords) {
        if (seen.has(k.id)) continue;
        seen.add(k.id);
        yield { id: k.id, name: k.name };
      }
    }
  }

  async *#flagTypes(): AsyncIterable<SourceRow> {
    const seen = new Set<number>();
    for (const resolved of this.#bugs) {
      for (const f of resolved.flags) seen.add(f.typeId);
      for (const a of resolved.attachments) for (const f of a.flags) seen.add(f.typeId);
    }
    for (const id of seen) {
      const row = await this.#prisma.flagType.findUnique({ where: { id } });
      if (!row) continue;
      yield {
        id: row.id,
        name: row.name,
        description: row.description,
        target_type: row.targetBugs ? 'b' : row.targetAttachments ? 'a' : 'b',
        is_active: row.isActive ? 1 : 0,
        is_requestable: row.isRequestable ? 1 : 0,
        is_multiplicable: row.isMultiplicable ? 1 : 0,
      };
    }
  }

  async *#groups(): AsyncIterable<SourceRow> {
    const seen = new Set<number>();
    for (const resolved of this.#bugs) {
      for (const g of resolved.groups) {
        if (seen.has(g.id)) continue;
        seen.add(g.id);
        const row = await this.#prisma.group.findUnique({ where: { id: g.id } });
        if (!row) continue;
        yield {
          id: row.id,
          name: row.name,
          description: row.description ?? '',
          isbuggroup: 0,
          userregexp: null,
        };
      }
    }
  }

  async *#bugs_(): AsyncIterable<SourceRow> {
    for (const resolved of this.#bugs) {
      const b = resolved.bug;
      yield {
        bug_id: b.bugId,
        reporter_accessible: b.reporterAccessible ? 1 : 0,
        cclist_accessible: b.cclistAccessible ? 1 : 0,
        assigned_to: resolved.assigneeId,
        bug_status: b.status,
        resolution: b.resolution,
        short_desc: b.shortDesc,
        op_sys: b.os,
        rep_platform: b.platform,
        priority: b.priority,
        bug_severity: b.severity,
        product_id: resolved.productId,
        component_id: resolved.componentId,
        version: b.version,
        target_milestone: b.targetMilestone ?? '',
        reporter: resolved.reporterId,
        qa_contact: resolved.qaContactId,
        status_whiteboard: b.statusWhiteboard,
        everconfirmed: b.everconfirmed,
        deadline: b.deadline,
        alias: resolved.alias,
        creation_ts: b.creationTs,
        delta_ts: b.deltaTs,
        estimated_time: decimal2(b.estimatedTime),
        remaining_time: decimal2(b.remainingTime),
      };
    }
  }

  async *#comments(): AsyncIterable<SourceRow> {
    for (const resolved of this.#bugs) {
      for (const c of resolved.comments) {
        const row: SourceRow = {
          comment_id: c.id,
          bug_id: resolved.bug.bugId,
          who: c.authorId,
          bug_when: c.when,
          thetext: c.text,
          isprivate: c.isPrivate ? 1 : 0,
          type: c.attachId !== null ? 5 : 0,
        };
        if (c.attachId !== null) row.extra_data = String(c.attachId);
        const workTime = decimal2(c.workTime);
        if (workTime !== undefined) row.work_time = workTime;
        yield row;
      }
    }
  }

  async *#attachments(): AsyncIterable<SourceRow> {
    for (const resolved of this.#bugs) {
      for (const a of resolved.attachments) {
        yield {
          attach_id: a.id,
          bug_id: resolved.bug.bugId,
          description: a.description,
          mimetype: a.mimeType,
          filename: a.filename,
          submitter_id: a.authorId,
          creation_ts: a.date,
          isobsolete: a.isObsolete ? 1 : 0,
          isprivate: a.isPrivate ? 1 : 0,
          ispatch: a.isPatch ? 1 : 0,
        };
      }
    }
  }

  async *#flags(): AsyncIterable<SourceRow> {
    for (const resolved of this.#bugs) {
      for (const f of resolved.flags) {
        yield {
          id: f.id,
          type_id: f.typeId,
          status: f.status,
          bug_id: resolved.bug.bugId,
          attach_id: null,
          creation_date: f.creationDate,
          modification_date: f.modificationDate,
          setter_id: f.setterId,
          requestee_id: f.requesteeId,
        };
      }
      for (const a of resolved.attachments) {
        for (const f of a.flags) {
          yield {
            id: f.id,
            type_id: f.typeId,
            status: f.status,
            bug_id: resolved.bug.bugId,
            attach_id: f.attachId,
            creation_date: f.creationDate,
            modification_date: f.modificationDate,
            setter_id: f.setterId,
            requestee_id: f.requesteeId,
          };
        }
      }
    }
  }

  async *#cc(): AsyncIterable<SourceRow> {
    for (const resolved of this.#bugs) {
      for (const who of resolved.cc) {
        yield { bug_id: resolved.bug.bugId, who };
      }
    }
  }

  async *#keywords(): AsyncIterable<SourceRow> {
    for (const resolved of this.#bugs) {
      for (const k of resolved.keywords) {
        yield { bug_id: resolved.bug.bugId, keywordid: k.id };
      }
    }
  }

  async *#dependencies(): AsyncIterable<SourceRow> {
    for (const resolved of this.#bugs) {
      const b = resolved.bug;
      for (const targetId of b.dependsOn) {
        // Same half-row reading as the legacy M2 reader: the owning bug is the blocked side.
        yield { blocked: b.bugId, dependson: targetId };
      }
      for (const targetId of b.blocks) {
        // The owning bug is the blocker (via the same blocker/blocks relation shape).
        yield { blocked: targetId, dependson: b.bugId };
      }
    }
  }

  async *#duplicates(): AsyncIterable<SourceRow> {
    for (const resolved of this.#bugs) {
      if (resolved.bug.duplicateOfId === null) continue;
      yield { dupe_of: resolved.bug.duplicateOfId, dupe: resolved.bug.bugId };
    }
  }

  async *#bugGroups(): AsyncIterable<SourceRow> {
    for (const resolved of this.#bugs) {
      for (const g of resolved.groups) {
        yield { bug_id: resolved.bug.bugId, group_id: g.id };
      }
    }
  }

  async *#seeAlso(): AsyncIterable<SourceRow> {
    for (const resolved of this.#bugs) {
      for (const url of resolved.bug.seeAlso) {
        if (url.trim() === '') continue;
        yield { bug_id: resolved.bug.bugId, value: url };
      }
    }
  }

  async *#aliases(): AsyncIterable<SourceRow> {
    for (const resolved of this.#bugs) {
      for (const alias of resolved.bug.alias) {
        yield { alias, bug_id: resolved.bug.bugId };
      }
    }
  }
}
