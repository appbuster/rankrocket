import { test, expect } from '@playwright/test';

test.describe('RankRocket Smoke Tests', () => {
  test('login page loads', async ({ page }) => {
    await page.goto('/login');
    await expect(page.locator('h2')).toContainText('RankRocket');
  });

  test('can login with demo credentials', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123456');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/dashboard', { timeout: 10000 });
  });

  test('dashboard shows stats', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123456');
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');
    await expect(page.locator('text=Dashboard')).toBeVisible();
  });

  test('no forbidden patterns on pages', async ({ page }) => {
    const forbidden = ['unlock', 'upgrade', 'pro feature', 'subscribe', 'paywall'];
    await page.goto('/dashboard');
    const content = await page.textContent('body');
    for (const pattern of forbidden) {
      expect(content?.toLowerCase()).not.toContain(pattern);
    }
  });
});
