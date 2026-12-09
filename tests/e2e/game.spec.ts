import { expect, test } from '@playwright/test';
import { expectStatus, move, openGame } from './helpers';

test.describe('local two-player game journeys', () => {
  test('1. starts a game, plays legal moves and switches turns and clocks', async ({ page }) => {
    await openGame(page);
    await expect(page.locator('[data-testid="chess-board"] .chess-piece')).toHaveCount(32);
    await expectStatus(page, 'White to move — clocks start after the first move');

    await move(page, 'e2', 'e4');
    await expectStatus(page, 'Black to move');
    await expect(page.getByTestId('clock-w')).toHaveText('10:00');
    await expect(page.getByTestId('move-white-1')).toHaveText('e4');
    await expect(page.getByTestId('square-e4')).toHaveAttribute('aria-label', /white pawn/);

    await move(page, 'e7', 'e5');
    await expectStatus(page, 'White to move');
    await expect(page.getByTestId('move-black-1')).toHaveText('e5');
    await expect(page.getByTestId('move-row-1')).toHaveText('1.e4e5');
    await expect(page.getByTestId('square-e7')).toHaveClass(/square-last/);
    await expect(page.getByTestId('square-e5')).toHaveClass(/square-last/);
  });

  test('2. rejects illegal moves without changing the board or timer', async ({ page }) => {
    await openGame(page);
    await move(page, 'a7', 'a6'); // opponent piece on White's turn
    await expectStatus(page, 'White to move');
    await expect(page.getByTestId('move-history')).not.toHaveText('a6');

    await move(page, 'e2', 'e5'); // pawn cannot jump three squares
    await expect(page.getByTestId('square-e2')).toHaveAttribute('aria-label', /white pawn/);
    await expect(page.getByTestId('square-e5')).toHaveAttribute('aria-label', /empty/);
    await expect(page.getByTestId('move-history')).not.toHaveText('a6');
    await expect(page.getByTestId('clock-w')).toHaveText('10:00');
    await expect(page.getByTestId('clock-b')).toHaveText('10:00');

    await move(page, 'e2', 'e4');
    await expect(page.getByTestId('move-white-1')).toHaveText('e4');
  });

  test('3. plays a checkmate sequence and shows the winner', async ({ page }) => {
    await openGame(page);
    await move(page, 'f2', 'f3');
    await move(page, 'e7', 'e5');
    await move(page, 'g2', 'g4');
    await move(page, 'd8', 'h4');

    await expect(page.getByTestId('game-result')).toBeVisible();
    await expect(page.getByTestId('result-headline')).toHaveText('Black wins');
    await expect(page.getByText('Black delivered checkmate.')).toBeVisible();
    await expect(page.getByTestId('status-headline')).toHaveText('Finished');
  });

  test('4. ends the game when a clock reaches zero', async ({ page }) => {
    await page.clock.install();
    await openGame(page);
    await move(page, 'e2', 'e4');
    await expectStatus(page, 'Black to move');

    await page.clock.fastForward(10 * 60 * 1000 + 2_000);
    await expect(page.getByTestId('game-result')).toBeVisible();
    await expect(page.getByTestId('result-headline')).toHaveText('White wins');
    await expect(page.getByText('Black ran out of time.')).toBeVisible();
    await expect(page.getByTestId('clock-b')).toHaveText('00:00');
    await expect(page.getByTestId('clock-w')).toHaveText('10:00');
  });

  test('5. lets a draw offer be declined and keeps the game running', async ({ page }) => {
    await openGame(page);
    await move(page, 'e2', 'e4');
    await page.getByRole('button', { name: 'Offer draw' }).click();
    await expect(page.getByTestId('draw-offer-dialog')).toBeVisible();
    await expect(page.getByText('Black has offered a draw')).toBeVisible();
    await page.getByTestId('decline-draw').click();
    await expect(page.getByTestId('draw-offer-dialog')).toHaveCount(0);
    await expect(page.getByTestId('game-result')).toHaveCount(0);
    await expect(page.getByTestId('notice')).toContainText('White declined the draw offer');
    await move(page, 'e7', 'e5');
    await expect(page.getByTestId('move-black-1')).toHaveText('e5');
  });

  test('6. accepts a draw offer and ends the game in a draw', async ({ page }) => {
    await openGame(page);
    await page.getByRole('button', { name: 'Offer draw' }).click();
    await expect(page.getByTestId('draw-offer-dialog')).toBeVisible();
    await page.getByTestId('accept-draw').click();
    await expect(page.getByTestId('game-result')).toBeVisible();
    await expect(page.getByTestId('result-headline')).toHaveText('Draw');
    await expect(page.getByText('Both players agreed to a draw.')).toBeVisible();
  });

  test('7. confirms before resetting a game and resets board and clocks', async ({ page }) => {
    await openGame(page);
    await move(page, 'e2', 'e4');
    await page.getByRole('button', { name: 'New game' }).first().click();
    await expect(page.getByTestId('confirm-dialog')).toBeVisible();
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByTestId('move-white-1')).toHaveText('e4');

    await page.getByRole('button', { name: 'New game' }).first().click();
    await page.getByRole('button', { name: 'Start new game' }).click();
    await expect(page.getByTestId('chess-board')).toBeVisible();
    await expect(page.getByTestId('clock-w')).toHaveText('10:00');
    await expect(page.getByTestId('clock-b')).toHaveText('10:00');
    await expect(page.getByTestId('move-history')).toContainText('Moves will appear here');
    await expect(page.getByTestId('square-e2')).toHaveAttribute('aria-label', /white pawn/);
    await expectStatus(page, 'White to move');
  });

  test('8. promotes a pawn to the chosen piece', async ({ page }) => {
    await openGame(page);
    const moves: [string, string][] = [
      ['h2', 'h4'], ['a7', 'a6'],
      ['h4', 'h5'], ['a6', 'a5'],
      ['h5', 'h6'], ['a5', 'a4'],
      ['h6', 'g7'], ['a4', 'a3'],
      ['g7', 'h8'],
    ];
    for (const [from, to] of moves) {
      await move(page, from, to);
    }
    await expect(page.getByTestId('promotion-dialog')).toBeVisible();
    await page.getByTestId('promote-n').click();
    await expect(page.getByTestId('promotion-dialog')).toHaveCount(0);
    await expect(page.getByTestId('square-h8')).toHaveAttribute('aria-label', /white knight/);
    await expect(page.getByTestId('move-white-5')).toHaveText('gxh8=N');
  });

  test('10. does not restore a game or its history after a refresh', async ({ page }) => {
    await openGame(page);
    await move(page, 'e2', 'e4');
    await expect(page.getByTestId('move-white-1')).toHaveText('e4');
    await page.reload();
    await expect(page.getByTestId('start-game')).toBeVisible();
    await expect(page.getByTestId('chess-board')).toHaveCount(0);
    await expect(page.locator('body')).not.toHaveText('1.e4');
  });
});
