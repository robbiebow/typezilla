import { describe, expect, it } from 'vitest';
import { serializeBugExport, type XmlExportData } from '../../src/serializers/xmlExport';

interface XmlExportFlagContract {
  id: number;
  typeId: number;
  name: string;
  status: string;
  setter: string;
  requestee: string | null;
}

/** The complete pure-serializer input contract for the Bugzilla 5.2 DTD. */
interface XmlExportDataContract {
  urlbase: string;
  maintainer: string;
  exporter: string | null;
  bug: {
    id: number;
    alias: string[];
    creationTs: string;
    shortDesc: string;
    deltaTs: string;
    reporterAccessible: boolean;
    cclistAccessible: boolean;
    classificationId: number;
    classification: string;
    product: string;
    component: string;
    version: string;
    platform: string;
    os: string;
    status: string;
    resolution: string | null;
    dupId: number | null;
    seeAlso: string[];
    bugFileLoc: string | null;
    whiteboard: string | null;
    keywords: string[];
    priority: string;
    severity: string;
    targetMilestone: string | null;
    dependsOn: number[];
    blocks: number[];
    everconfirmed: boolean;
    reporter: string;
    reporterName: string;
    assignedTo: string;
    assignedToName: string;
    cc: string[];
    estimatedTime: number | null;
    remainingTime: number | null;
    actualTime: number | null;
    deadline: string | null;
    qaContact: string | null;
    qaContactName: string;
    votes: number | null;
    groups: Array<{ id: number; name: string }>;
    flags: XmlExportFlagContract[];
    commentSortOrder: string | null;
  };
  comments: Array<{
    id: number;
    count: number;
    attachId: number | null;
    who: string;
    whoName: string;
    when: string;
    workTime: number | null;
    text: string;
    isPrivate: boolean;
  }>;
  attachments: Array<{
    id: number;
    isObsolete: boolean;
    isPatch: boolean;
    isPrivate: boolean;
    when: string;
    deltaTs: string;
    desc: string;
    filename: string;
    mimeType: string;
    size: number;
    attacher: string;
    attacherName: string;
    content: Buffer | null;
    flags: XmlExportFlagContract[];
  }>;
  customFields: Array<{ name: string; value: string }>;
}

function makeData(): XmlExportDataContract {
  return {
    urlbase: 'https://bugs.example.test/',
    maintainer: 'maintainer@example.test',
    exporter: 'exporter@example.test',
    bug: {
      id: 42,
      alias: ['first-alias', 'second-alias'],
      creationTs: '2024-01-02T03:04:05.987Z',
      shortDesc: 'A complete export',
      deltaTs: '2024-01-03T04:05:06.987Z',
      reporterAccessible: false,
      cclistAccessible: true,
      classificationId: 3,
      classification: 'Unclassified',
      product: 'Product A',
      component: 'Component B',
      version: '1.2',
      platform: 'PC',
      os: 'Linux',
      status: 'RESOLVED',
      resolution: 'FIXED',
      dupId: 7,
      seeAlso: ['https://tracker.example/1', 'https://tracker.example/2'],
      bugFileLoc: 'https://files.example/repro',
      whiteboard: '[release-blocker]',
      keywords: ['crash', 'regression'],
      priority: 'P1',
      severity: 'critical',
      targetMilestone: '2.0',
      dependsOn: [10, 11],
      blocks: [12],
      everconfirmed: true,
      reporter: 'reporter@example.test',
      reporterName: 'Rita Reporter',
      assignedTo: 'assignee@example.test',
      assignedToName: 'Alex Assignee',
      cc: ['one@example.test', 'two@example.test'],
      estimatedTime: 1.5,
      remainingTime: 0.25,
      actualTime: 2,
      deadline: '2024-02-03',
      qaContact: 'qa@example.test',
      qaContactName: 'Quinn QA',
      votes: 3,
      groups: [{ id: 4, name: 'Staff' }],
      flags: [
        {
          id: 100,
          typeId: 8,
          name: 'review',
          status: '+',
          setter: 'setter@example.test',
          requestee: null,
        },
        {
          id: 101,
          typeId: 9,
          name: 'needinfo',
          status: '?',
          setter: 'setter@example.test',
          requestee: 'requestee@example.test',
        },
      ],
      commentSortOrder: 'newest_to_oldest',
    },
    comments: [
      {
        id: 500,
        count: 3,
        attachId: 900,
        who: 'commenter@example.test',
        whoName: 'Casey Commenter',
        when: '2024-01-04T05:06:07.999Z',
        workTime: 1.5,
        text: 'Comment body',
        isPrivate: true,
      },
      {
        id: 501,
        count: 7,
        attachId: null,
        who: 'second@example.test',
        whoName: 'Sam Second',
        when: '2024-01-05T06:07:08.999Z',
        workTime: null,
        text: 'Second public comment',
        isPrivate: false,
      },
    ],
    attachments: [
      {
        id: 900,
        isObsolete: true,
        isPatch: true,
        isPrivate: true,
        when: '2024-01-05T06:07:08.123Z',
        deltaTs: '2024-01-06T07:08:09.456Z',
        desc: 'Patch attachment',
        filename: 'fix.diff',
        mimeType: 'text/x-diff',
        size: 11,
        attacher: 'attacher@example.test',
        attacherName: 'Ada Attacher',
        content: Buffer.from('hello world'),
        flags: [
          {
            id: 102,
            typeId: 10,
            name: 'attachment-review',
            status: '-',
            setter: 'reviewer@example.test',
            requestee: null,
          },
        ],
      },
    ],
    customFields: [
      { name: 'cf_project', value: 'Apollo' },
      { name: 'cf_priority', value: 'High' },
    ],
  };
}

function serialize(data: XmlExportDataContract): string {
  // Transitional runtime input only: the legacy implementation iterates this
  // removed field. The contract above intentionally has no activity property.
  const legacyRuntimeCompatibility = { activity: [] };
  const input: XmlExportData = { ...data, ...legacyRuntimeCompatibility };
  return serializeBugExport(input);
}

function openingTags(xml: string): string[] {
  return Array.from(xml.matchAll(/<([a-z_][a-z0-9_]*)\b[^>]*>/g), (match) => match[1]);
}

describe('serializeBugExport Bugzilla 5.2 document', () => {
  it('emits the XML prologue, external DTD, and bugzilla metadata before the bug', () => {
    const xml = serialize(makeData());

    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8" standalone="yes" ?>')).toBe(true);
    expect(xml).toContain(
      '<!DOCTYPE bugzilla SYSTEM "https://bugs.example.test/page.cgi?id=bugzilla.dtd">',
    );
    expect(xml).toContain('<bugzilla');
    expect(xml).toContain('version="5.2"');
    expect(xml).toContain('urlbase="https://bugs.example.test/"');
    expect(xml).toContain('maintainer="maintainer@example.test"');
    expect(xml).toContain('exporter="exporter@example.test"');
    expect(xml.indexOf('<bugzilla')).toBeLessThan(xml.indexOf('<bug>'));
    expect(xml.trim().endsWith('</bugzilla>')).toBe(true);
  });

  it('emits every bug, comment, attachment, flag, and custom-field element in DTD order', () => {
    const xml = serialize(makeData());

    expect(openingTags(xml)).toEqual([
      'bugzilla',
      'bug',
      'bug_id',
      'alias',
      'alias',
      'creation_ts',
      'short_desc',
      'delta_ts',
      'reporter_accessible',
      'cclist_accessible',
      'classification_id',
      'classification',
      'product',
      'component',
      'version',
      'rep_platform',
      'op_sys',
      'bug_status',
      'resolution',
      'dup_id',
      'see_also',
      'see_also',
      'bug_file_loc',
      'status_whiteboard',
      'keywords',
      'keywords',
      'priority',
      'bug_severity',
      'target_milestone',
      'dependson',
      'dependson',
      'blocked',
      'everconfirmed',
      'reporter',
      'assigned_to',
      'cc',
      'cc',
      'estimated_time',
      'remaining_time',
      'actual_time',
      'deadline',
      'qa_contact',
      'cf_project',
      'cf_priority',
      'votes',
      'group',
      'flag',
      'flag',
      'comment_sort_order',
      'long_desc',
      'commentid',
      'comment_count',
      'attachid',
      'who',
      'bug_when',
      'work_time',
      'thetext',
      'long_desc',
      'commentid',
      'comment_count',
      'who',
      'bug_when',
      'thetext',
      'attachment',
      'attachid',
      'date',
      'delta_ts',
      'desc',
      'filename',
      'type',
      'size',
      'attacher',
      'data',
      'flag',
    ]);
  });

  it('serializes bug values with Bugzilla timestamps, names, booleans, and time formatting', () => {
    const xml = serialize(makeData());

    expect(xml).toContain('<bug_id>42</bug_id>');
    expect(xml).toContain('<creation_ts>2024-01-02 03:04:05 +0000</creation_ts>');
    expect(xml).toContain('<delta_ts>2024-01-03 04:05:06 +0000</delta_ts>');
    expect(xml).toContain('<rep_platform>PC</rep_platform>');
    expect(xml).toContain('<op_sys>Linux</op_sys>');
    expect(xml).toContain('<dup_id>7</dup_id>');
    expect(xml).toContain('<status_whiteboard>[release-blocker]</status_whiteboard>');
    expect(xml).toContain('<dependson>10</dependson>');
    expect(xml).toContain('<dependson>11</dependson>');
    expect(xml).toContain('<blocked>12</blocked>');
    expect(xml).toContain('<everconfirmed>1</everconfirmed>');
    expect(xml).toContain('<reporter_accessible>0</reporter_accessible>');
    expect(xml).toContain('<cclist_accessible>1</cclist_accessible>');
    expect(xml).toContain('<classification_id>3</classification_id>');
    expect(xml).toContain('<classification>Unclassified</classification>');
    expect(xml).toContain('<reporter name="Rita Reporter">reporter@example.test</reporter>');
    expect(xml).toContain('<assigned_to name="Alex Assignee">assignee@example.test</assigned_to>');
    expect(xml).toContain('<estimated_time>1.50</estimated_time>');
    expect(xml).toContain('<remaining_time>0.25</remaining_time>');
    expect(xml).toContain('<actual_time>2.00</actual_time>');
    expect(xml).toContain('<deadline>2024-02-03</deadline>');
    expect(xml).toContain('<qa_contact name="Quinn QA">qa@example.test</qa_contact>');
    expect(xml).toContain('<votes>3</votes>');
    expect(xml).toContain('<group id="4">Staff</group>');
  });

  it('serializes bug flags as empty elements with all required attributes', () => {
    const xml = serialize(makeData());

    expect(xml).toMatch(
      /<flag\s+name="review"\s+id="100"\s+type_id="8"\s+status="\+"\s+setter="setter@example\.test"\s*\/>/,
    );
    expect(xml).toMatch(
      /<flag\s+name="needinfo"\s+id="101"\s+type_id="9"\s+status="\?"\s+setter="setter@example\.test"\s+requestee="requestee@example\.test"\s*\/>/,
    );
  });

  it('serializes all long_desc fields and emits private comments already supplied by the repository', () => {
    const xml = serialize(makeData());

    expect(xml).toContain('<long_desc isprivate="1">');
    expect(xml).toContain('<commentid>500</commentid>');
    expect(xml).toContain('<comment_count>3</comment_count>');
    expect(xml).toContain('<comment_count>7</comment_count>');
    expect(xml.indexOf('<comment_count>3</comment_count>')).toBeLessThan(
      xml.indexOf('<comment_count>7</comment_count>'),
    );
    expect(xml).toContain('<attachid>900</attachid>');
    expect(xml).toContain('<who name="Casey Commenter">commenter@example.test</who>');
    expect(xml).toContain('<bug_when>2024-01-04 05:06:07 +0000</bug_when>');
    expect(xml).toContain('<work_time>1.50</work_time>');
    expect(xml).toContain('<thetext>Comment body</thetext>');
  });

  it('serializes attachment metadata, exact base64 bytes, and nested flags without a token', () => {
    const xml = serialize(makeData());

    expect(xml).toMatch(/<attachment\s+isobsolete="1"\s+ispatch="1"\s+isprivate="1"\s*>/);
    expect(xml).toContain('<attachid>900</attachid>');
    expect(xml).toContain('<date>2024-01-05 06:07:08 +0000</date>');
    expect(xml).toContain('<delta_ts>2024-01-06 07:08:09 +0000</delta_ts>');
    expect(xml).toContain('<desc>Patch attachment</desc>');
    expect(xml).toContain('<filename>fix.diff</filename>');
    expect(xml).toContain('<type>text/x-diff</type>');
    expect(xml).toContain('<size>11</size>');
    expect(xml).toContain('<attacher name="Ada Attacher">attacher@example.test</attacher>');
    expect(xml).toContain(
      `<data encoding="base64">${Buffer.from('hello world').toString('base64')}</data>`,
    );
    expect(xml).toContain('name="attachment-review"');
    expect(xml).not.toContain('<token>');
  });

  it('omits data for an attachment whose content is null', () => {
    const data = makeData();
    data.attachments[0].content = null;

    const xml = serialize(data);

    expect(xml).toContain('<attachid>900</attachid>');
    expect(xml).not.toContain('<data');
  });

  it('omits absent and empty optional fields and empty custom-field values', () => {
    const data = makeData();
    Object.assign(data.bug, {
      alias: [],
      resolution: '',
      dupId: null,
      seeAlso: [],
      bugFileLoc: '',
      whiteboard: null,
      keywords: [],
      targetMilestone: '',
      dependsOn: [],
      blocks: [],
      cc: [],
      deadline: null,
      qaContact: '',
      votes: null,
      groups: [],
      flags: [],
      commentSortOrder: null,
    });
    data.exporter = null;
    // The omission case covers every flag element, including attachment flags;
    // makeData() intentionally carries one in the sibling serialization test.
    data.attachments[0].flags = [];
    data.customFields = [
      { name: 'cf_empty', value: '' },
      { name: 'cf_present', value: 'value' },
    ];

    const xml = serialize(data);

    for (const tag of [
      'alias',
      'resolution',
      'dup_id',
      'see_also',
      'bug_file_loc',
      'status_whiteboard',
      'keywords',
      'target_milestone',
      'dependson',
      'blocked',
      'cc',
      'deadline',
      'qa_contact',
      'votes',
      'group',
      'flag',
      'comment_sort_order',
      'cf_empty',
    ]) {
      expect(openingTags(xml)).not.toContain(tag);
    }
    expect(xml).not.toContain('exporter=');
    expect(xml).toContain('<cf_present>value</cf_present>');
  });

  it('omits estimated_time, remaining_time, and actual_time when their values are null', () => {
    const data = makeData();
    data.bug.estimatedTime = null;
    data.bug.remainingTime = null;
    data.bug.actualTime = null;

    const xml = serialize(data);

    expect(xml).not.toContain('<estimated_time');
    expect(xml).not.toContain('<remaining_time');
    expect(xml).not.toContain('<actual_time');
  });

  it('omits work_time for comments whose work time is null', () => {
    const data = makeData();
    data.comments[0].workTime = null;
    data.comments[1].workTime = null;

    const xml = serialize(data);

    expect(xml).not.toContain('<work_time>');
  });

  it('emits zero times and zero votes but omits zero comment work_time and attachid', () => {
    const data = makeData();
    data.bug.estimatedTime = 0;
    data.bug.remainingTime = 0;
    data.bug.actualTime = 0;
    data.bug.votes = 0;
    data.comments[0].workTime = 0;
    data.comments[0].attachId = null;

    const xml = serialize(data);

    expect(xml).toContain('<estimated_time>0.00</estimated_time>');
    expect(xml).toContain('<remaining_time>0.00</remaining_time>');
    expect(xml).toContain('<actual_time>0.00</actual_time>');
    expect(xml).toContain('<votes>0</votes>');
    expect(xml).not.toContain('<work_time>');
    const longDesc = xml.match(/<long_desc\b[\s\S]*?<\/long_desc>/)?.[0] ?? '';
    expect(longDesc).not.toContain('<attachid>');
  });

  it('includes a flag requestee only for a request flag with a requestee', () => {
    const data = makeData();
    data.bug.flags = [
      {
        id: 1,
        typeId: 2,
        name: 'review',
        status: '+',
        setter: 'setter@example.test',
        requestee: 'ignored@example.test',
      },
      {
        id: 3,
        typeId: 4,
        name: 'needinfo',
        status: '?',
        setter: 'setter@example.test',
        requestee: null,
      },
    ];

    const xml = serialize(data);

    expect(xml.match(/<flag\b/g) ?? []).toHaveLength(3); // two bug flags and one attachment flag
    expect(xml).toContain('name="review"');
    expect(xml).toContain('name="needinfo"');
    expect(xml).not.toContain('requestee=');
  });

  it('escapes and strips invalid XML characters in text, attributes, and custom fields', () => {
    const data = makeData();
    data.urlbase = 'https://bugs.example.test/?a=1&b="quoted"';
    data.maintainer = 'Main\u0001 "Admin" & Co';
    data.exporter = 'export\u0002@example.test';
    data.bug.shortDesc = 'bad\u0003 <summary> & text';
    data.bug.reporterName = 'Rita\u0004 "R" & <Admin>';
    data.comments[0].text = 'bad\u0005 </thetext><script>alert(1)</script>';
    data.attachments[0].filename = 'bad\u0006 <file> & name';
    data.customFields = [{ name: 'cf_note', value: 'bad\u0007 <value> & more' }];

    const xml = serialize(data);

    expect(xml).toContain('https://bugs.example.test/?a=1&amp;b=&quot;quoted&quot;');
    expect(xml).toContain('maintainer="Main &quot;Admin&quot; &amp; Co"');
    expect(xml).toContain('exporter="export@example.test"');
    expect(xml).toContain('<short_desc>bad &lt;summary&gt; &amp; text</short_desc>');
    expect(xml).toContain('name="Rita &quot;R&quot; &amp; &lt;Admin&gt;"');
    expect(xml).toContain(
      '<thetext>bad &lt;/thetext&gt;&lt;script&gt;alert(1)&lt;/script&gt;</thetext>',
    );
    expect(xml).toContain('<filename>bad &lt;file&gt; &amp; name</filename>');
    expect(xml).toContain('<cf_note>bad &lt;value&gt; &amp; more</cf_note>');
    expect(xml).not.toContain('<script>');
    // biome-ignore lint/suspicious/noControlCharactersInRegex: asserting absence of XML-invalid control chars
    expect(xml).not.toMatch(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/);
  });

  it('does not XML-escape or otherwise corrupt base64 attachment data', () => {
    const data = makeData();
    const bytes = Buffer.from([0x00, 0xfb, 0xff, 0xbf, 0x3c, 0x3e, 0x26, 0xff]);
    data.attachments[0].content = bytes;

    const xml = serialize(data);

    expect(xml).toContain(`<data encoding="base64">${bytes.toString('base64')}</data>`);
    expect(xml).not.toContain('&amp;#');
  });

  it('normalizes ISO timestamps with offsets to Bugzilla UTC timestamps', () => {
    const data = makeData();
    data.bug.creationTs = '2024-01-02T03:04:05-05:00';

    const xml = serialize(data);

    expect(xml).toContain('<creation_ts>2024-01-02 08:04:05 +0000</creation_ts>');
  });

  it('emits everconfirmed as zero for an unconfirmed bug', () => {
    const data = makeData();
    data.bug.everconfirmed = false;

    const xml = serialize(data);

    expect(xml).toContain('<everconfirmed>0</everconfirmed>');
  });
});
