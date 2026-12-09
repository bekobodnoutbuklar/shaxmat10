import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { PromotionDialog } from '../../src/components/PromotionDialog/PromotionDialog';

describe('PromotionDialog', () => {
  it('offers queen, rook, bishop and knight and returns the selection', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onCancel = vi.fn();
    render(<PromotionDialog color="w" onSelect={onSelect} onCancel={onCancel} />);

    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
    expect(screen.getAllByRole('button')).toHaveLength(5);
    await user.click(screen.getByTestId('promote-n'));
    expect(onSelect).toHaveBeenCalledWith('n');
  });

  it('can be cancelled by button or Escape', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    const { unmount } = render(
      <PromotionDialog color="b" onSelect={vi.fn()} onCancel={onCancel} />,
    );
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    unmount();

    render(<PromotionDialog color="b" onSelect={vi.fn()} onCancel={onCancel} />);
    await user.keyboard('{Escape}');
    expect(onCancel).toHaveBeenCalledTimes(2);
  });
});
