import { expect, type Page } from '@playwright/test';

export const PASSWORD = 'password123';
export const USER = 'user@example.com';
export const ADMIN = 'admin@example.com';
export const API = 'http://localhost:3001';

export async function loginAs(page: Page, email: string, password = PASSWORD): Promise<void> {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page).toHaveURL(/\/bugs$/);
}
