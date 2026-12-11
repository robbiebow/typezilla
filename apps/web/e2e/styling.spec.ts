import { expect, test } from '@playwright/test';
import { loginAs, USER } from './helpers';

test('presents login controls as a polished, accessible form', async ({ page }) => {
  await page.goto('/login');

  const form = page.locator('form.stack');
  const input = page.getByLabel('Email');
  const button = page.getByRole('button', { name: 'Log in' });

  const borderRadius = await form.evaluate((element) =>
    Number.parseFloat(getComputedStyle(element).borderTopLeftRadius),
  );
  const minHeight = await input.evaluate((element) =>
    Number.parseFloat(getComputedStyle(element).minHeight),
  );
  const buttonBackground = await button.evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  );

  expect(borderRadius).toBeGreaterThanOrEqual(8);
  expect(minHeight).toBeGreaterThanOrEqual(48);
  expect(buttonBackground).not.toBe('rgba(0, 0, 0, 0)');
});

test('presents a responsive application shell', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/login');

  await expect(page.locator('nav.nav')).toHaveCSS('flex-wrap', 'wrap');
  const bodyBackground = await page
    .locator('body')
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  const navBackground = await page
    .locator('nav.nav')
    .evaluate((element) => getComputedStyle(element).backgroundColor);

  expect(bodyBackground).not.toBe('rgb(255, 255, 255)');
  expect(navBackground).not.toBe('rgba(0, 0, 0, 0)');
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(hasHorizontalOverflow).toBe(false);
});

test('presents the bug list as a readable data table', async ({ page }) => {
  await loginAs(page, USER);

  const table = page.locator('table');
  await expect(table).toBeVisible();
  const borderRadius = await table.evaluate((element) =>
    Number.parseFloat(getComputedStyle(element).borderTopLeftRadius),
  );
  const headerBackground = await page
    .locator('th')
    .first()
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  const cellPadding = await page
    .locator('th')
    .first()
    .evaluate((element) => Number.parseFloat(getComputedStyle(element).paddingTop));

  expect(borderRadius).toBeGreaterThanOrEqual(8);
  expect(headerBackground).not.toBe('rgba(0, 0, 0, 0)');
  expect(cellPadding).toBeGreaterThanOrEqual(8);
});

test('provides a light-surface focus outline with adequate contrast', async ({ page }) => {
  await page.goto('/login');

  const button = page.getByRole('button', { name: 'Log in' });
  await button.focus();
  const outline = await button.evaluate((el) => {
    const style = getComputedStyle(el);
    const parse = (c: string) => c.match(/\d+/g)!.map(Number).slice(0, 3);
    const lum = ([r, g, b]: number[]) => {
      const f = (v: number) => {
        v /= 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      };
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const outlineColor = parse(style.outlineColor);
    const contrastVsWhite = (hi: number, lo: number) => (hi + 0.05) / (lo + 0.05);
    const bg = lum([255, 255, 255]);
    const out = lum(outlineColor);
    return {
      outlineStyle: style.outlineStyle,
      outlineColor: style.outlineColor,
      ratio: contrastVsWhite(Math.max(out, bg), Math.min(out, bg)),
    };
  });

  expect(outline.outlineStyle).not.toBe('none');
  expect(outline.ratio).toBeGreaterThanOrEqual(4.5);
});
