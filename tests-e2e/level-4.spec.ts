import { expect, test } from '@playwright/test';

test('home page shows four levels with a level 4 quiz stop', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('section.level')).toHaveCount(4);
  await expect(page.locator('section.level[data-level="4"] h2')).toContainText('Deep dives');
  await expect(page.locator('a[href="/quiz/4"]')).toHaveCount(1);
});

test('last lesson of levels 3 and 4 link to their own quiz', async ({ page }) => {
  await page.goto('/lessons/case-chat');
  await expect(page.locator('a.next')).toHaveAttribute('href', '/quiz/3');
  await page.goto('/lessons/case-ride-hailing');
  await expect(page.locator('a.next')).toHaveAttribute('href', '/quiz/4');
});

test('level 4 quiz page loads with five questions', async ({ page }) => {
  await page.goto('/quiz/4');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Level 4 quiz');
  await expect(page.locator('fieldset[data-q]')).toHaveCount(5);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 375, height: 812 } });
  test('home page with four levels has no horizontal overflow', async ({ page }) => {
    await page.goto('/');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
