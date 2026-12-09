import { expect, test } from '@playwright/test';
import { move, openGame } from './helpers';

test.use({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true });

test('9. works on mobile viewports without horizontal overflow', async ({ page }) => {
  await openGame(page);
  await expect(page.getByTestId('player-w')).toBeVisible();
  await expect(page.getByTestId('player-b')).toBeVisible();
  await expect(page.getByTestId('clock-w')).toBeVisible();
  await expect(page.getByTestId('clock-b')).toBeVisible();

  // Tap-to-move works with touch input.
  await move(page, 'e2', 'e4');
  await expect(page.getByTestId('move-white-1')).toHaveText('e4');

  for (const width of [320, 375, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(60);
    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      board: (() => {
        const rect = document.querySelector('[data-testid="chess-board"]')!.getBoundingClientRect();
        return { width: rect.width, height: rect.height, left: rect.left, right: rect.right };
      })(),
    }));
    expect(metrics.scrollWidth, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(metrics.innerWidth + 1);
    expect(Math.abs(metrics.board.width - metrics.board.height), `board not square at ${width}px`).toBeLessThan(2);
    expect(metrics.board.width, `board too large at ${width}px`).toBeGreaterThan(0);
    expect(metrics.board.left, `board clipped at ${width}px`).toBeGreaterThanOrEqual(0);
    expect(metrics.board.right, `board clipped at ${width}px`).toBeLessThanOrEqual(metrics.innerWidth + 1);
  }
});
