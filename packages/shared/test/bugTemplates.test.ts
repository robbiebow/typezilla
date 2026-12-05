import { describe, expect, it } from 'vitest';
import { formatBugDescription } from '../src/bugTemplates';

describe('default bug descriptions', () => {
  it('returns the supplied description byte-for-byte without adding markup', () => {
    const description = '  Steps:\n1. open <bug>\n2. save  ';

    const result = formatBugDescription({ format: 'default', description });

    expect(result).toBe(description);
  });

  it('treats an omitted default description as an empty string', () => {
    expect(formatBugDescription({ format: 'default' })).toBe('');
  });
});

describe('guided bug descriptions', () => {
  it('formats the guided sections as plain text with stable Bugzilla-style labels', () => {
    const result = formatBugDescription({
      format: 'guided',
      stepsToReproduce: 'Open the bug and press Save',
      actualResults: 'Nothing happens',
      expectedResults: 'The bug is saved',
      additionalInformation: 'Firefox on Linux',
    });

    expect(result).toBe(
      [
        'Steps to reproduce:',
        'Open the bug and press Save',
        '',
        'Actual results:',
        'Nothing happens',
        '',
        'Expected results:',
        'The bug is saved',
        '',
        'Additional information:',
        'Firefox on Linux',
      ].join('\n'),
    );
    expect(result).not.toContain('<');
  });

  it('omits placeholder text and sections whose meaningful value is empty', () => {
    const result = formatBugDescription({
      format: 'guided',
      stepsToReproduce: '  ',
      actualResults: 'What actually happened?',
      expectedResults: 'What did you expect to happen?',
      additionalInformation: 'A useful detail',
    });

    expect(result).toBe('Additional information:\nA useful detail');
  });
});

describe('guided placeholder omission by locale', () => {
  it('omits the untouched placeholders of the given locale (no)', () => {
    const result = formatBugDescription(
      {
        format: 'guided',
        stepsToReproduce: '  ',
        actualResults: 'Hva skjedde faktisk?',
        expectedResults: 'Hva forventet du skulle skje?',
        additionalInformation: 'Et nyttig detalj',
      },
      'no',
    );

    expect(result).toBe('Additional information:\nEt nyttig detalj');
  });

  it('keeps a placeholder of another locale as real content', () => {
    const result = formatBugDescription(
      { format: 'guided', actualResults: 'Hva skjedde faktisk?' },
      'en',
    );

    expect(result).toBe('Actual results:\nHva skjedde faktisk?');
  });

  it('still omits the English placeholders for the default locale', () => {
    const result = formatBugDescription({
      format: 'guided',
      actualResults: 'What actually happened?',
    });

    expect(result).toBe('');
  });
});

describe('description format validation', () => {
  it('rejects unknown formats instead of silently selecting a formatter', () => {
    expect(() => formatBugDescription({ format: 'markdown', description: 'body' })).toThrow(
      'unknown bug description format',
    );
  });
});
