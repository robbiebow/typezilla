import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { lintMarkdown } from './checks';

const configPath = fileURLToPath(new URL('../../../.markdownlint.json', import.meta.url));
const filePath = fileURLToPath(new URL('./fixtures/rules.md', import.meta.url));
const allowlist = ['MFA', 'API', 'Typezilla', 'CSV', 'UI', 'ID'];

function config(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    default: false,
    MD013: true,
    MD025: true,
    MD040: true,
    MD041: true,
    TZ001: { allowlist },
    ...overrides,
  };
}

describe('markdownlint rule configuration', () => {
  it('exists and enables exactly MD013, MD025, MD040, MD041, and TZ001', () => {
    // Arrange
    const expectedRules = ['MD013', 'MD025', 'MD040', 'MD041', 'TZ001'];

    // Act
    const configExists = existsSync(configPath);
    const parsed = configExists ? JSON.parse(readFileSync(configPath, 'utf8')) : {};
    const enabledRules = Object.keys(parsed)
      .filter((rule) => rule !== 'default')
      .sort();

    // Assert
    expect(configExists).toBe(true);
    expect(parsed.default).toBe(false);
    expect(enabledRules).toEqual(expectedRules);
  });

  it('rejects an invalid rule setting with a precise configuration error', () => {
    // Arrange
    const invalidConfig = config({ MD013: { line_length: 0 } });
    const content = '# Line length\n';

    // Act
    const act = () => lintMarkdown(content, filePath, invalidConfig);

    // Assert
    expect(act).toThrowError(
      'Invalid markdownlint config: MD013.line_length must be a positive integer',
    );
  });

  it('rejects non-boolean values for boolean-only rules', () => {
    for (const rule of ['MD025', 'MD040', 'MD041']) {
      for (const invalid of ['false', {}, [], 1]) {
        expect(
          () => lintMarkdown('# Bool\n', filePath, config({ [rule]: invalid })),
          `${rule} set to ${JSON.stringify(invalid)} must be rejected`,
        ).toThrowError(`Invalid markdownlint config: ${rule} must be a boolean`);
      }
    }
  });

  it('rejects a non-boolean default setting', () => {
    expect(() => lintMarkdown('# Default\n', filePath, config({ default: 'true' }))).toThrowError(
      'Invalid markdownlint config: default must be a boolean',
    );
  });

  it('rejects array or non-object values where a rule object is required', () => {
    for (const rule of ['MD013', 'TZ001']) {
      for (const invalid of [[], 'enabled']) {
        expect(
          () => lintMarkdown('# Object\n', filePath, config({ [rule]: invalid })),
          `${rule} set to ${JSON.stringify(invalid)} must be rejected`,
        ).toThrowError(`Invalid markdownlint config: ${rule} must be boolean or an object`);
      }
    }
  });

  it('rejects unknown rule settings', () => {
    expect(() => lintMarkdown('# Unknown\n', filePath, config({ MD999: true }))).toThrowError(
      'Invalid markdownlint config: unknown rule "MD999"',
    );
  });

  it('rejects unknown settings nested inside rule objects', () => {
    expect(() =>
      lintMarkdown('# Nested\n', filePath, config({ MD013: { lineLength: 100 } })),
    ).toThrowError('Invalid markdownlint config: unknown setting "MD013.lineLength"');
    expect(() =>
      lintMarkdown('# Nested\n', filePath, config({ TZ001: { allowList: [] } })),
    ).toThrowError('Invalid markdownlint config: unknown setting "TZ001.allowList"');
  });

  it('rejects null values where a rule object is required', () => {
    for (const rule of ['MD013', 'TZ001']) {
      expect(() => lintMarkdown('# Null\n', filePath, config({ [rule]: null }))).toThrowError(
        `Invalid markdownlint config: ${rule} must be boolean or an object`,
      );
    }
  });
});

describe('MD013 line length', () => {
  it('reports long lines only when the rule is enabled', () => {
    // Arrange
    const content = `# Line length\n\n${'a'.repeat(101)}\n`;

    // Act
    const disabledViolations = lintMarkdown(content, filePath, config({ MD013: false }));
    const enabledViolations = lintMarkdown(content, filePath, config({ MD013: true }));

    // Assert
    expect(disabledViolations).toEqual([]);
    expect(enabledViolations).toEqual([
      expect.objectContaining({
        filePath,
        line: 3,
        rule: 'MD013',
        message: 'MD013 line 3: line length 101 exceeds 100',
      }),
    ]);
  });

  it('uses 100 characters as the default limit and reports only lines over the boundary', () => {
    // Arrange
    const content = `# Line length\n\n${'a'.repeat(100)}\n${'b'.repeat(101)}\n`;

    // Act
    const violations = lintMarkdown(content, filePath, config());

    // Assert
    expect(violations).toEqual([
      expect.objectContaining({
        filePath,
        line: 4,
        rule: 'MD013',
        message: 'MD013 line 4: line length 101 exceeds 100',
      }),
    ]);
  });

  it('uses the configured line_length instead of the default limit', () => {
    // Arrange
    const content = `# Line length\n\n${'a'.repeat(21)}\n`;
    const customConfig = config({ MD013: { line_length: 20 } });

    // Act
    const violations = lintMarkdown(content, filePath, customConfig);

    // Assert
    expect(violations).toEqual([
      expect.objectContaining({
        filePath,
        line: 3,
        rule: 'MD013',
        message: 'MD013 line 3: line length 21 exceeds 20',
      }),
    ]);
  });
});

describe('TZ001 sentence-case headings', () => {
  it('reports title case and mid-heading capitalization in H1, H2, and H3 with precise messages', () => {
    // Arrange
    const content = [
      '# File Your First Bug',
      '',
      '## Get Started With MFA Setup',
      '',
      '### Export CSV Data',
      '',
    ].join('\n');

    // Act
    const violations = lintMarkdown(content, filePath, config());

    // Assert
    expect(violations).toEqual([
      expect.objectContaining({
        filePath,
        line: 1,
        rule: 'TZ001',
        message: 'TZ001 line 1: heading "File Your First Bug" must use sentence case',
      }),
      expect.objectContaining({
        filePath,
        line: 3,
        rule: 'TZ001',
        message: 'TZ001 line 3: heading "Get Started With MFA Setup" must use sentence case',
      }),
      expect.objectContaining({
        filePath,
        line: 5,
        rule: 'TZ001',
        message: 'TZ001 line 5: heading "Export CSV Data" must use sentence case',
      }),
    ]);
  });

  it('accepts sentence-case headings and configured acronyms or proper nouns', () => {
    // Arrange
    const content = [
      '# File your first bug',
      '',
      '## Set up MFA',
      '',
      '### Use the API for Typezilla CSV UI ID',
      '',
    ].join('\n');
    const customConfig = config({
      TZ001: { allowlist: [...allowlist, 'GitHub'] },
    });
    const customContent = '# Authenticate with GitHub\n';

    // Act
    const violations = lintMarkdown(content, filePath, customConfig);
    const defaultViolations = lintMarkdown(customContent, filePath, config());
    const customViolations = lintMarkdown(customContent, filePath, customConfig);

    // Assert
    expect(violations).toEqual([]);
    expect(defaultViolations).toEqual([
      expect.objectContaining({
        filePath,
        line: 1,
        rule: 'TZ001',
        message: 'TZ001 line 1: heading "Authenticate with GitHub" must use sentence case',
      }),
    ]);
    expect(customViolations).toEqual([]);
  });
});
