import { expect, type Page } from '@playwright/test';

export async function openGame(page: Page) {
  await page.goto('/');
  await expect(page.getByTestId('start-game')).toBeVisible();
  await page.getByTestId('start-game').click();
  await expect(page.getByTestId('chess-board')).toBeVisible();
  await expect(page.getByTestId('clock-w')).toHaveText('10:00');
  await expect(page.getByTestId('clock-b')).toHaveText('10:00');
}

export async function move(page: Page, from: string, to: string) {
  await page.getByTestId(`square-${from}`).click();
  await page.getByTestId(`square-${to}`).click();
}

export function expectStatus(page: Page, text: string) {
  return expect(page.getByTestId('game-status')).toContainText(text);
}
