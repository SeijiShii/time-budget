import { test, expect, type Page } from '@playwright/test';
import type { ReviewResult } from '../src/features/review/reviewService';

async function mockReview(page: Page, result: ReviewResult) {
  await page.route('**/api/activities', (r) => r.fulfill({ json: [] }));
  await page.route('**/api/review**', (r) => r.fulfill({ json: result }));
}

test('ふりかえり: サマリ + 活動別バー', async ({ page }) => {
  await mockReview(page, {
    overall: { totalMin: 150, avgMoodValue: 0.5, avgMood: 'good', entryCount: 3 },
    perActivity: [
      { id: 'a1', userId: 'g', name: 'ジョギング', createdAt: '', archivedAt: null, totalMin: 120, avgMoodValue: 1, avgMood: 'good', entryCount: 2 },
      { id: 'a2', userId: 'g', name: 'SNS', createdAt: '', archivedAt: null, totalMin: 30, avgMoodValue: -1, avgMood: 'bad', entryCount: 1 },
    ],
  });
  await page.goto('/');
  await page.getByRole('link', { name: 'ふりかえり' }).click();
  await expect(page.getByText('2時間30分')).toBeVisible();
  await expect(page.getByText('ジョギング')).toBeVisible();
  await expect(page.getByText('SNS')).toBeVisible();
});

test('ふりかえり: 記録ゼロで空状態', async ({ page }) => {
  await mockReview(page, { overall: { totalMin: 0, avgMoodValue: 0, avgMood: 'normal', entryCount: 0 }, perActivity: [] });
  await page.goto('/review');
  await expect(page.getByText(/この期間の記録はまだありません/)).toBeVisible();
});

test('法務ページ: フッタ導線(O55)から到達', async ({ page }) => {
  await page.route('**/api/activities', (r) => r.fulfill({ json: [] }));
  await page.goto('/');
  await page.getByRole('link', { name: '特定商取引法表記' }).click();
  await expect(page.getByRole('heading', { name: '特定商取引法に基づく表記' })).toBeVisible();
  // O43: 対価(100円)が明示
  await expect(page.getByText(/100円/)).toBeVisible();
});
