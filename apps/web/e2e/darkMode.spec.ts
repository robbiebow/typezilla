import { expect, test } from '@playwright/test';
import { ADMIN, loginAs } from './helpers';

test.use({ colorScheme: 'dark' });

function parseRgb(color: string): number[] {
  const channels = color.match(/\d+/g);
  if (!channels || channels.length < 3) {
    throw new Error(`Expected an RGB color, received: ${color}`);
  }
  return channels.map(Number).slice(0, 3);
}

function relativeLuminance(color: string): number {
  const [r, g, b] = parseRgb(color);
  const channel = (value: number) => {
    value /= 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrastRatio(first: string, second: string): number {
  const firstLuminance = relativeLuminance(first);
  const secondLuminance = relativeLuminance(second);
  const lighter = Math.max(firstLuminance, secondLuminance);
  const darker = Math.min(firstLuminance, secondLuminance);
  return (lighter + 0.05) / (darker + 0.05);
}

test('renders dark surfaces in dark mode', async ({ page }) => {
  await page.goto('/login');

  const body = page.locator('body');
  const bodyBackground = await body.evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  );
  const bodyText = await body.evaluate((element) => getComputedStyle(element).color);
  const navBackground = await page
    .locator('nav.nav')
    .evaluate((element) => getComputedStyle(element).backgroundColor);

  expect(relativeLuminance(bodyBackground)).toBeLessThan(0.2);
  expect(relativeLuminance(bodyText)).toBeGreaterThan(0.6);
  expect(relativeLuminance(navBackground)).toBeLessThan(0.2);
});

test('keeps focus contrast accessible in dark mode', async ({ page }) => {
  await page.goto('/login');

  const button = page.getByRole('button', { name: 'Log in' });
  await button.focus();
  const outline = await button.evaluate((element) => {
    const style = getComputedStyle(element);
    return { color: style.outlineColor, style: style.outlineStyle };
  });
  const surfaceBackground = await page
    .locator('body')
    .evaluate((element) => getComputedStyle(element).backgroundColor);

  expect(outline.style).not.toBe('none');
  expect(contrastRatio(outline.color, surfaceBackground)).toBeGreaterThanOrEqual(3);
});

test('renders the nav disclosure menu legibly in dark mode', async ({ page }) => {
  await loginAs(page, ADMIN);

  const details = page.locator('details.nav-group', { hasText: 'Admin' });
  await details.locator('summary').click();
  await expect(details).toHaveAttribute('open', '');

  const menu = details.locator('ul.nav-group-menu');
  await expect(menu).toBeVisible();
  const menuBackground = await menu.evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  );
  const linkText = await menu
    .locator('a')
    .first()
    .evaluate((element) => getComputedStyle(element).color);

  expect(relativeLuminance(menuBackground)).toBeLessThan(0.2);
  expect(relativeLuminance(linkText)).toBeGreaterThan(0.6);
  expect(contrastRatio(linkText, menuBackground)).toBeGreaterThanOrEqual(4.5);
});

test('does not horizontally overflow at narrow width in dark mode', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await loginAs(page, ADMIN);

  // Open the disclosures first: the positioned dropdown menus are the risk.
  for (const summary of await page.locator('nav.nav details > summary').all()) {
    await summary.click();
  }

  const width = await page.evaluate(() => ({
    client: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth,
  }));

  expect(width.scroll).toBeLessThanOrEqual(width.client);
});
