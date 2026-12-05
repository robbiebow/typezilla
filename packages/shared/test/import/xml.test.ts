import { describe, expect, it } from 'vitest';
import { parseBugzillaXml } from '../../src/import/xml';

/**
 * Bugzilla XML export parser tests. The parser is pure: XML string in, source-row-shaped
 * entities out (the same shapes the M2 writers and transform/map* functions consume from
 * MysqlSourceReader). Malformed XML and unknown entities must surface Zod-style errors:
 * a ZodError whose issues carry { path, message }.
 */

const bugXml = `<?xml version="1.0" encoding="UTF-8"?>
<bugzilla>
  <bug>
    <bug_id>3</bug_id>
    <assigned_to>2</assigned_to>
    <bug_status>RESOLVED</bug_status>
    <resolution>FIXED</resolution>
    <short_desc>Third bug summary</short_desc>
    <op_sys>Windows</op_sys>
    <rep_platform>Mac</rep_platform>
    <priority>P1</priority>
    <bug_severity>critical</bug_severity>
    <product_id>2</product_id>
    <component_id>2</component_id>
    <version>2.0</version>
    <target_milestone>M1</target_milestone>
    <reporter>2</reporter>
    <qa_contact>4</qa_contact>
    <status_whiteboard>[inbound]</status_whiteboard>
    <everconfirmed>1</everconfirmed>
    <deadline>2020-06-30 00:00:00</deadline>
    <alias>bug-three</alias>
    <creation_ts>2020-06-17 12:00:00</creation_ts>
    <delta_ts>2020-06-18 12:00:00</delta_ts>
    <cc>5</cc>
    <cc>1</cc>
    <dependson>1</dependson>
    <blocked>4</blocked>
    <keywords>regression</keywords>
    <keywords>crash</keywords>
    <long_desc isprivate="1">
      <comment_id>6</comment_id>
      <who>3</who>
      <bug_when>2020-06-17 12:30:00</bug_when>
      <thetext>Insider note</thetext>
      <type>0</type>
    </long_desc>
    <attachment>
      <attach_id>2</attach_id>
      <description>A binary dump</description>
      <mimetype>application/octet-stream</mimetype>
      <filename>dump.bin</filename>
      <submitter_id>1</submitter_id>
      <creation_ts>2020-06-17 12:30:00</creation_ts>
      <isobsolete>1</isobsolete>
      <isprivate>0</isprivate>
      <flag id="7">
        <type_id>1</type_id>
        <status>+</status>
        <creation_date>2020-06-17 12:31:00</creation_date>
        <modification_date>2020-06-17 12:31:00</modification_date>
        <setter_id>2</setter_id>
        <requestee_id>4</requestee_id>
      </flag>
    </attachment>
  </bug>
</bugzilla>`;

const MINIMAL = `<?xml version="1.0"?>
<bugzilla>
  <bug>
    <bug_id>1</bug_id>
    <assigned_to>1</assigned_to>
    <bug_status>NEW</bug_status>
    <resolution></resolution>
    <short_desc>First</short_desc>
    <op_sys>All</op_sys>
    <rep_platform>All</rep_platform>
    <priority>P2</priority>
    <bug_severity>normal</bug_severity>
    <product_id>1</product_id>
    <component_id>1</component_id>
    <version>1.0</version>
    <target_milestone>---</target_milestone>
    <reporter>1</reporter>
    <everconfirmed>0</everconfirmed>
    <creation_ts>2020-06-15 12:00:00</creation_ts>
    <delta_ts>2020-06-15 12:00:00</delta_ts>
  </bug>
</bugzilla>`;

function parse(xml: string) {
  return parseBugzillaXml(xml);
}

describe('parseBugzillaXml', () => {
  it('parses a bug into the BugRow shape consumed by mapBug/writeBugBatch', () => {
    const { bugs } = parse(bugXml);
    expect(bugs).toEqual([
      {
        bug_id: 3,
        assigned_to: 2,
        bug_status: 'RESOLVED',
        resolution: 'FIXED',
        short_desc: 'Third bug summary',
        op_sys: 'Windows',
        rep_platform: 'Mac',
        priority: 'P1',
        bug_severity: 'critical',
        product_id: 2,
        component_id: 2,
        version: '2.0',
        target_milestone: 'M1',
        reporter: 2,
        qa_contact: 4,
        status_whiteboard: '[inbound]',
        everconfirmed: 1,
        deadline: new Date('2020-06-30T00:00:00.000Z'),
        alias: 'bug-three',
        creation_ts: new Date('2020-06-17T12:00:00.000Z'),
        delta_ts: new Date('2020-06-18T12:00:00.000Z'),
      },
    ]);
  });

  it('parses comments into the CommentRow shape consumed by mapComment', () => {
    const { comments } = parse(bugXml);
    expect(comments).toEqual([
      {
        comment_id: 6,
        bug_id: 3,
        who: 3,
        bug_when: new Date('2020-06-17T12:30:00.000Z'),
        thetext: 'Insider note',
        isprivate: 1,
        type: 0,
      },
    ]);
  });

  it('parses attachments into the AttachmentRow shape consumed by mapAttachment', () => {
    const { attachments } = parse(bugXml);
    expect(attachments).toEqual([
      {
        attach_id: 2,
        bug_id: 3,
        description: 'A binary dump',
        mimetype: 'application/octet-stream',
        filename: 'dump.bin',
        submitter_id: 1,
        creation_ts: new Date('2020-06-17T12:30:00.000Z'),
        isobsolete: 1,
        isprivate: 0,
      },
    ]);
  });

  it('parses attachment flags into the FlagRow shape consumed by mapFlag', () => {
    const { flags } = parse(bugXml);
    expect(flags).toEqual([
      {
        id: 7,
        type_id: 1,
        status: '+',
        bug_id: 3,
        attach_id: 2,
        creation_date: new Date('2020-06-17T12:31:00.000Z'),
        modification_date: new Date('2020-06-17T12:31:00.000Z'),
        setter_id: 2,
        requestee_id: 4,
      },
    ]);
  });

  it('parses cc entries as { bug_id, who } rows', () => {
    const { cc } = parse(bugXml);
    expect(cc).toEqual([
      { bug_id: 3, who: 5 },
      { bug_id: 3, who: 1 },
    ]);
  });

  it('parses dependencies as { blocked, dependson } rows in document order', () => {
    const { dependencies } = parse(bugXml);
    expect(dependencies).toEqual([
      { blocked: null, dependson: 1 },
      { blocked: 4, dependson: null },
    ]);
  });

  it('parses keywords as { bug_id, keywordid } rows', () => {
    const { keywords } = parse(bugXml);
    expect(keywords).toEqual([
      { bug_id: 3, keywordid: 1 },
      { bug_id: 3, keywordid: 2 },
    ]);
  });

  it('parses a minimal bug with empty optional fields', () => {
    const { bugs, comments, attachments, flags, cc, dependencies, keywords } = parse(MINIMAL);
    expect(bugs[0]).toMatchObject({
      bug_id: 1,
      qa_contact: null,
      status_whiteboard: null,
      alias: null,
      deadline: null,
    });
    expect(comments).toEqual([]);
    expect(attachments).toEqual([]);
    expect(flags).toEqual([]);
    expect(cc).toEqual([]);
    expect(dependencies).toEqual([]);
    expect(keywords).toEqual([]);
  });

  it('throws a Zod-style error for malformed XML', () => {
    let error: unknown;
    try {
      parse('<bugzilla><bug></bugzilla>');
    } catch (e) {
      error = e;
    }
    expect(error).toBeDefined();
    expect((error as { name?: string }).name).toBe('ZodError');
    const issues = (error as { issues?: Array<{ path: (string | number)[]; message: string }> })
      .issues;
    expect(Array.isArray(issues)).toBe(true);
    expect(issues!.length).toBeGreaterThan(0);
    expect(issues![0].path.length).toBeGreaterThan(0);
    expect(typeof issues![0].message).toBe('string');
  });

  it('throws a Zod-style error naming the path of an unknown entity inside a bug', () => {
    const xml = MINIMAL.replace(
      '<reporter>1</reporter>',
      '<reporter>1</reporter><wibble>1</wibble>',
    );
    let error: unknown;
    try {
      parse(xml);
    } catch (e) {
      error = e;
    }
    expect((error as { name?: string }).name).toBe('ZodError');
    const issues = (error as { issues?: Array<{ path: (string | number)[]; message: string }> })
      .issues;
    expect(issues!.some((i) => i.path.includes('wibble'))).toBe(true);
  });

  it('throws a Zod-style error for an unknown top-level element', () => {
    const xml = MINIMAL.replace('<bug>', '<gnat>');
    let error: unknown;
    try {
      parse(xml);
    } catch (e) {
      error = e;
    }
    expect((error as { name?: string }).name).toBe('ZodError');
    const issues = (error as { issues?: Array<{ path: (string | number)[]; message: string }> })
      .issues;
    expect(issues!.some((i) => i.path.includes('gnat'))).toBe(true);
  });

  it('reports every missing required bug field, not just the first', () => {
    const xml = `<?xml version="1.0"?>
<bugzilla><bug><bug_id>9</bug_id></bug></bugzilla>`;
    let error: unknown;
    try {
      parse(xml);
    } catch (e) {
      error = e;
    }
    const issues = (error as { issues?: Array<{ path: (string | number)[]; message: string }> })
      .issues;
    expect(issues!.length).toBeGreaterThanOrEqual(2);
    expect(issues!.some((i) => i.path.includes('bug_status'))).toBe(true);
    expect(issues!.some((i) => i.path.includes('short_desc'))).toBe(true);
  });
});
