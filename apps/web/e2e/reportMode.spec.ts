import { expect, test } from '@playwright/test';
import { loginAs, USER } from './helpers';

test('default /reports is the grouped-count report with an accessible mode switch', async ({
  page,
}) => {
  await loginAs(page, USER);
  await page.goto('/reports');

  // count mode (default): the grouped-count form and headers render
  await expect(page.getByLabel('Group by')).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'Value' })).toHaveCount(0); // no source yet: no report table renders

  const switchNav = page.getByRole('navigation', { name: 'Report type' });
  const countLink = switchNav.getByRole('link', { name: 'Bug count' });
  const tableLink = switchNav.getByRole('link', { name: 'Cross-tab' });
  await expect(countLink).toHaveAttribute('aria-current', 'page');
  await expect(tableLink).not.toHaveAttribute('aria-current', 'page');

  await tableLink.click();
  await expect(page).toHaveURL(/reportType=table/);
  await expect(tableLink).toHaveAttribute('aria-current', 'page');
  await expect(page.getByLabel('Row dimension')).toBeVisible();

  await switchNav.getByRole('link', { name: 'Bug count' }).click();
  await expect(page).toHaveURL(/reportType=count/);
  await expect(page.getByLabel('Group by')).toBeVisible();
});
