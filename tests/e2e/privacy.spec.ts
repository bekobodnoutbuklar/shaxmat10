import { expect, test } from '@playwright/test';
import { move, openGame } from './helpers';

test('privacy: no external requests, accounts, game storage or console errors', async ({ page }) => {
  const external: string[] = [];
  const errors: string[] = [];
  page.on('request', (request) => {
    const url = request.url();
    if (!url.startsWith('http://127.0.0.1:4173') && !url.startsWith('data:') && !url.startsWith('blob:')) {
      external.push(url);
    }
  });
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));

  await openGame(page);
  await move(page, 'e2', 'e4');
  await move(page, 'e7', 'e5');
  await page.waitForTimeout(200);

  expect(external).toEqual([]);
  expect(errors).toEqual([]);
  await expect(page.getByRole('textbox')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /log in|sign up|register/i })).toHaveCount(0);

  const storage = await page.evaluate(() =>
    Object.fromEntries(Object.entries(window.localStorage).filter(([key]) => key.startsWith('nihola.'))),
  );
  expect(Object.keys(storage).sort()).toEqual(['nihola.board.theme', 'nihola.sound.enabled']);
  expect(JSON.stringify(storage)).not.toContain('e4');
  expect(JSON.stringify(storage)).not.toContain('history');
});

test('privacy: the sound preference can be toggled and persists', async ({ page }) => {
  await openGame(page);
  const toggle = page.getByTestId('sound-toggle');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await page.reload();
  await expect(page.getByTestId('start-game')).toBeVisible();
  await expect(page.getByTestId('sound-toggle')).toHaveAttribute('aria-pressed', 'false');
});
