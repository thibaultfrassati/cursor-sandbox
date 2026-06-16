import { test, expect } from '@playwright/test';

test('homepage renders and exposes /api/health', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('agents IA');

  const health = await request.get('/api/health');
  expect(health.status()).toBe(200);
  const json = (await health.json()) as { status: string };
  expect(json.status).toBe('ok');
});
