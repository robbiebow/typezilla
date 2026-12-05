import { ZodError } from 'zod';
import { describe, expect, it } from 'vitest';
import * as xmlModule from '../../src/import/xml';
import type { BugzillaDtdBug, BugzillaDtdDocument } from '../../src/import/xml';

/**
 * Specification for Bugzilla 5.2's real show_bug.cgi XML export (bugzilla.dtd),
 * rather than the MySQL-row-shaped XML consumed by parseBugzillaXml.
 */
const parseBugzillaDtdXml = (
  xmlModule as unknown as {
    parseBugzillaDtdXml?: (xml: string) => BugzillaDtdDocument;
  }
).parseBugzillaDtdXml;

function parse(xml: string): BugzillaDtdDocument {
  expect(parseBugzillaDtdXml, 'parseBugzillaDtdXml must be exported from import/xml').toBeTypeOf(
    'function',
  );
  return parseBugzillaDtdXml!(xml);
}

function fullBug(document: BugzillaDtdDocument, index = 0): BugzillaDtdBug {
  const bug = document.bugs[index]!;
  expect(bug.error).toBeNull();
  if (bug.error !== null) throw new Error('Expected a full bug, not an error entry');
  return bug;
}

function exportDocument(...bugs: string[]): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<!DOCTYPE bugzilla SYSTEM "https://bugzilla.example/page.cgi?id=bugzilla.dtd">
<bugzilla version="5.2" urlbase="https://bugzilla.example/" maintainer="maintainer@example.com" exporter="exporter@example.com">
${bugs.join('\n')}
</bugzilla>`;
}

const FULL_BUG = `<bug>
  <bug_id>42</bug_id>
  <alias>first-alias</alias>
  <alias>second-alias</alias>
  <creation_ts>2020-06-17 12:30:00</creation_ts>
  <short_desc>A real Bugzilla export</short_desc>
  <delta_ts>2020-06-18 01:15:30 +0000</delta_ts>
  <reporter_accessible>1</reporter_accessible>
  <cclist_accessible>1</cclist_accessible>
  <classification_id>1</classification_id>
  <classification>Unclassified</classification>
  <product>Product &amp; Service</product>
  <component>Parser</component>
  <version>5.2</version>
  <rep_platform>PC</rep_platform>
  <op_sys>Linux</op_sys>
  <bug_status>RESOLVED</bug_status>
  <resolution>FIXED</resolution>
  <dup_id>7</dup_id>
  <see_also>https://bugs.example/show_bug.cgi?id=1</see_also>
  <see_also>https://github.com/example/repo/issues/2</see_also>
  <bug_file_loc>https://example.test/?a=1&amp;b=2</bug_file_loc>
  <status_whiteboard>[imported]</status_whiteboard>
  <keywords>regression</keywords>
  <keywords>crash</keywords>
  <priority>P1</priority>
  <bug_severity>critical</bug_severity>
  <target_milestone>M1</target_milestone>
  <dependson>41</dependson>
  <dependson>40</dependson>
  <blocked>43</blocked>
  <everconfirmed>1</everconfirmed>
  <reporter name="Reporter Person">reporter@example.com</reporter>
  <assigned_to name="Assignee Person">assignee@example.com</assigned_to>
  <cc name="First Watcher">first.cc@example.com</cc>
  <cc>second.cc@example.com</cc>
  <estimated_time>1:30</estimated_time>
  <remaining_time>1.5</remaining_time>
  <actual_time>0.25</actual_time>
  <deadline>2020-06-30</deadline>
  <qa_contact name="QA Person">qa@example.com</qa_contact>
  <cf_customer>Example &amp; Co</cf_customer>
  <cf_tags>one</cf_tags>
  <cf_tags>two</cf_tags>
  <votes>12</votes>
  <token>ignored-bug-token</token>
  <group id="8">security</group>
  <group id="16">staff</group>
  <flag name="review" id="90" type_id="4" status="?" setter="setter@example.com" requestee="requestee@example.com" />
  <flag name="approval" id="91" type_id="5" status="+" setter="approver@example.com" />
  <comment_sort_order>oldest_to_newest</comment_sort_order>
  <long_desc isprivate="1">
    <commentid>100</commentid>
    <comment_count>3</comment_count>
    <attachid>200</attachid>
    <who name="Commenter Person">commenter@example.com</who>
    <bug_when>2020-06-17 12:45:00 +0000</bug_when>
    <work_time>1:30</work_time>
    <thetext>Private &lt;note&gt; &amp; details</thetext>
  </long_desc>
  <long_desc isprivate="0">
    <commentid>101</commentid>
    <who>anonymous@example.com</who>
    <bug_when>2020-06-17 13:00:00</bug_when>
    <thetext><![CDATA[Line 1
Line <2> & raw 🚀]]></thetext>
  </long_desc>
  <attachment isobsolete="1" ispatch="1" isprivate="1">
    <attachid>200</attachid>
    <date>2020-06-17 14:00:00 +0000</date>
    <delta_ts>2020-06-17 15:00:00 +0000</delta_ts>
    <desc>A &quot;patch&quot;</desc>
    <filename>hello.txt</filename>
    <type>text/plain</type>
    <size>5</size>
    <attacher name="Attacher Person">attacher@example.com</attacher>
    <token>ignored-attachment-token</token>
    <data encoding="base64">aGVsbG8=</data>
    <flag name="review" id="300" type_id="4" status="+" setter="attachment.setter@example.com" />
  </attachment>
  <attachment isobsolete="0" ispatch="0" isprivate="0">
    <attachid>201</attachid>
    <date>2020-06-17 16:00:00</date>
    <delta_ts>2020-06-17 16:05:00</delta_ts>
    <desc>Empty attachment</desc>
    <filename>empty.bin</filename>
    <type>application/octet-stream</type>
    <size>0</size>
    <attacher>second.attacher@example.com</attacher>
    <token>also-ignored</token>
  </attachment>
</bug>`;

const MINIMAL_BUG = `<bug>
  <bug_id>2</bug_id>
  <creation_ts>2020-06-17 12:30:00 +0530</creation_ts>
  <short_desc>Minimal bug</short_desc>
  <delta_ts>2020-06-17 12:30:00</delta_ts>
  <product>Product</product>
  <component>Component</component>
  <version>1.0</version>
  <rep_platform>All</rep_platform>
  <op_sys>All</op_sys>
  <bug_status>NEW</bug_status>
  <priority>P2</priority>
  <bug_severity>normal</bug_severity>
  <everconfirmed>0</everconfirmed>
  <reporter>minimal.reporter@example.com</reporter>
  <assigned_to>minimal.assignee@example.com</assigned_to>
</bug>`;

type XmlIssue = { path: (string | number)[]; message: string };

function getZodIssues(xml: string): XmlIssue[] {
  let thrown: unknown;
  try {
    parse(xml);
  } catch (error) {
    thrown = error;
  }
  expect(thrown).toBeInstanceOf(ZodError);
  const issues = (thrown as { issues: XmlIssue[] }).issues;
  expect(issues.length).toBeGreaterThan(0);
  for (const issue of issues) {
    expect(Array.isArray(issue.path)).toBe(true);
    expect(typeof issue.message).toBe('string');
  }
  return issues;
}

describe('parseBugzillaDtdXml', () => {
  it('parses document metadata and multiple bug children', () => {
    const document = parse(exportDocument(FULL_BUG, MINIMAL_BUG));

    expect(document).toMatchObject({
      version: '5.2',
      urlbase: 'https://bugzilla.example/',
      maintainer: 'maintainer@example.com',
      exporter: 'exporter@example.com',
    });
    expect(document.bugs.map((bug) => ({ bugId: bug.bugId, error: bug.error }))).toEqual([
      { bugId: 42, error: null },
      { bugId: 2, error: null },
    ]);
  });

  it('maps core bug fields and named people from the DTD element names', () => {
    const { bugs } = parse(exportDocument(FULL_BUG));

    expect(bugs[0]).toMatchObject({
      bugId: 42,
      shortDesc: 'A real Bugzilla export',
      status: 'RESOLVED',
      resolution: 'FIXED',
      duplicateOfId: 7,
      product: 'Product & Service',
      component: 'Parser',
      version: '5.2',
      targetMilestone: 'M1',
      platform: 'PC',
      os: 'Linux',
      statusWhiteboard: '[imported]',
      bugFileLoc: 'https://example.test/?a=1&b=2',
      priority: 'P1',
      severity: 'critical',
      everconfirmed: 1,
      reporter: { email: 'reporter@example.com', name: 'Reporter Person' },
      assignedTo: { email: 'assignee@example.com', name: 'Assignee Person' },
      qaContact: { email: 'qa@example.com', name: 'QA Person' },
    });
  });

  it('parses repeatable aliases, relationships, CCs, groups, keywords, and custom fields', () => {
    const { bugs } = parse(exportDocument(FULL_BUG));

    expect(bugs[0]).toMatchObject({
      alias: ['first-alias', 'second-alias'],
      cc: [
        { email: 'first.cc@example.com', name: 'First Watcher' },
        { email: 'second.cc@example.com', name: null },
      ],
      keywords: ['regression', 'crash'],
      seeAlso: [
        'https://bugs.example/show_bug.cgi?id=1',
        'https://github.com/example/repo/issues/2',
      ],
      dependsOn: [41, 40],
      blocks: [43],
      groups: [
        { id: '8', name: 'security' },
        { id: '16', name: 'staff' },
      ],
      customFields: [
        { name: 'cf_customer', value: 'Example & Co' },
        { name: 'cf_tags', value: 'one' },
        { name: 'cf_tags', value: 'two' },
      ],
    });
  });

  it('keeps time-tracking strings and parses votes and a date-only deadline', () => {
    const { bugs } = parse(exportDocument(FULL_BUG));

    expect(bugs[0]).toMatchObject({
      estimatedTime: '1:30',
      remainingTime: '1.5',
      actualTime: '0.25',
      votes: 12,
      deadline: new Date('2020-06-30T00:00:00.000Z'),
    });
  });

  it('uses literal UTC for zone-less timestamps and honours explicit offsets', () => {
    const { bugs } = parse(exportDocument(FULL_BUG, MINIMAL_BUG));

    expect(bugs[0]).toMatchObject({
      creationTs: new Date('2020-06-17T12:30:00.000Z'),
      deltaTs: new Date('2020-06-18T01:15:30.000Z'),
    });
    expect(bugs[1]).toMatchObject({
      creationTs: new Date('2020-06-17T07:00:00.000Z'),
      deltaTs: new Date('2020-06-17T12:30:00.000Z'),
    });
  });

  it('defaults omitted optional bug values without inventing nested records', () => {
    const { bugs } = parse(exportDocument(MINIMAL_BUG));

    expect(bugs[0]).toMatchObject({
      resolution: null,
      duplicateOfId: null,
      targetMilestone: null,
      statusWhiteboard: null,
      bugFileLoc: null,
      deadline: null,
      estimatedTime: null,
      remainingTime: null,
      actualTime: null,
      votes: null,
      reporter: { email: 'minimal.reporter@example.com', name: null },
      assignedTo: { email: 'minimal.assignee@example.com', name: null },
      qaContact: null,
      alias: [],
      cc: [],
      keywords: [],
      seeAlso: [],
      dependsOn: [],
      blocks: [],
      groups: [],
      flags: [],
      comments: [],
      attachments: [],
      customFields: [],
    });
  });

  it('parses comment ids, people, timestamps, privacy, attachment links, and raw work_time', () => {
    const bug = fullBug(parse(exportDocument(FULL_BUG)));

    expect(bug.comments[0]).toEqual({
      id: 100,
      count: 3,
      attachId: 200,
      author: { email: 'commenter@example.com', name: 'Commenter Person' },
      when: new Date('2020-06-17T12:45:00.000Z'),
      workTime: '1:30',
      isPrivate: true,
      text: 'Private <note> & details',
    });
  });

  it('preserves CDATA, multi-line unicode comment text and defaults optional comment fields', () => {
    const bug = fullBug(parse(exportDocument(FULL_BUG)));

    expect(bug.comments[1]).toEqual({
      id: 101,
      count: 0,
      attachId: null,
      author: { email: 'anonymous@example.com', name: null },
      when: new Date('2020-06-17T13:00:00.000Z'),
      workTime: null,
      isPrivate: false,
      text: 'Line 1\nLine <2> & raw 🚀',
    });
  });

  it('preserves intentional leading and trailing whitespace in comment text', () => {
    const bugXml = MINIMAL_BUG.replace(
      '</bug>',
      `<long_desc isprivate="0">
        <commentid>200</commentid>
        <who>commenter@example.com</who>
        <bug_when>2020-06-17 12:45:00 +0000</bug_when>
        <thetext>\n  leading and trailing  \n\n</thetext>
      </long_desc>
    </bug>`,
    );

    const bug = fullBug(parse(exportDocument(bugXml)));

    expect(bug.comments[0]?.text).toBe('\n  leading and trailing  \n\n');
  });

  it('preserves intentional leading and trailing whitespace in CDATA comment text', () => {
    const bugXml = MINIMAL_BUG.replace(
      '</bug>',
      `<long_desc isprivate="0">
        <commentid>200</commentid>
        <who>commenter@example.com</who>
        <bug_when>2020-06-17 12:45:00 +0000</bug_when>
        <thetext><![CDATA[\n  leading and trailing  \n\n]]></thetext>
      </long_desc>
    </bug>`,
    );

    const bug = fullBug(parse(exportDocument(bugXml)));

    expect(bug.comments[0]?.text).toBe('\n  leading and trailing  \n\n');
  });

  it('preserves a comment whose text contains only whitespace', () => {
    const bugXml = MINIMAL_BUG.replace(
      '</bug>',
      `<long_desc isprivate="0">
        <commentid>200</commentid>
        <who>commenter@example.com</who>
        <bug_when>2020-06-17 12:45:00 +0000</bug_when>
        <thetext>  \n\t </thetext>
      </long_desc>
    </bug>`,
    );

    const bug = fullBug(parse(exportDocument(bugXml)));

    expect(bug.comments).toHaveLength(1);
    expect(bug.comments[0]?.text).toBe('  \n\t ');
  });

  it('parses attachment fields, boolean attributes, base64 data, and nested flags', () => {
    const bug = fullBug(parse(exportDocument(FULL_BUG)));

    expect(bug.attachments[0]).toEqual({
      id: 200,
      date: new Date('2020-06-17T14:00:00.000Z'),
      deltaTs: new Date('2020-06-17T15:00:00.000Z'),
      description: 'A "patch"',
      filename: 'hello.txt',
      mimeType: 'text/plain',
      size: 5,
      attacher: { email: 'attacher@example.com', name: 'Attacher Person' },
      isPatch: true,
      isObsolete: true,
      isPrivate: true,
      data: Buffer.from('hello'),
      flags: [
        {
          id: '300',
          name: 'review',
          typeId: '4',
          status: '+',
          setter: { email: 'attachment.setter@example.com', name: null },
          requestee: null,
        },
      ],
    });
  });

  it('returns null attachment data, ignores token, and preserves false boolean attributes', () => {
    const bug = fullBug(parse(exportDocument(FULL_BUG)));

    expect(bug.attachments[1]).toEqual({
      id: 201,
      date: new Date('2020-06-17T16:00:00.000Z'),
      deltaTs: new Date('2020-06-17T16:05:00.000Z'),
      description: 'Empty attachment',
      filename: 'empty.bin',
      mimeType: 'application/octet-stream',
      size: 0,
      attacher: { email: 'second.attacher@example.com', name: null },
      isPatch: false,
      isObsolete: false,
      isPrivate: false,
      data: null,
      flags: [],
    });
  });

  it('parses bug-level flags and a requestee on a question flag', () => {
    const bug = fullBug(parse(exportDocument(FULL_BUG)));

    expect(bug.flags).toEqual([
      {
        id: '90',
        name: 'review',
        typeId: '4',
        status: '?',
        setter: { email: 'setter@example.com', name: null },
        requestee: { email: 'requestee@example.com', name: null },
      },
      {
        id: '91',
        name: 'approval',
        typeId: '5',
        status: '+',
        setter: { email: 'approver@example.com', name: null },
        requestee: null,
      },
    ]);
  });

  it('throws ZodError with path and message issues for malformed XML', () => {
    const issues = getZodIssues('<bugzilla><bug></bugzilla>');

    expect(issues[0]?.path.length).toBeGreaterThan(0);
  });

  it('throws ZodError identifying an unknown nested element', () => {
    const issues = getZodIssues(
      exportDocument(FULL_BUG.replace('</short_desc>', '</short_desc><wibble>bad</wibble>')),
    );

    expect(issues.some((issue) => issue.path.includes('wibble'))).toBe(true);
  });

  it('collects issues for every missing required bug element', () => {
    const issues = getZodIssues(exportDocument('<bug><bug_id>9</bug_id></bug>'));

    expect(issues.length).toBeGreaterThanOrEqual(3);
    expect(issues.some((issue) => issue.path.includes('short_desc'))).toBe(true);
    expect(issues.some((issue) => issue.path.includes('bug_status'))).toBe(true);
    expect(issues.some((issue) => issue.path.includes('creation_ts'))).toBe(true);
  });

  it('returns only bugId and error for an error bug without throwing', () => {
    const document = parse(exportDocument('<bug error="NotFound"><bug_id>7</bug_id></bug>'));

    expect(document.bugs).toEqual([{ bugId: 7, error: 'NotFound' }]);
  });

  it('is re-exported through the shared package index', async () => {
    const index = await import('../../src');

    expect(index.parseBugzillaDtdXml).toBe(parseBugzillaDtdXml);
    expect(index.parseBugzillaDtdXml).toBeTypeOf('function');
  });
});
