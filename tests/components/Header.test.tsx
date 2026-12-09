import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Header } from '../../src/components/Header/Header';

function renderHeader(overrides: Partial<React.ComponentProps<typeof Header>> = {}) {
  const props: React.ComponentProps<typeof Header> = {
    soundEnabled: true,
    onToggleSound: vi.fn(),
    themeLabel: 'Sage',
    onCycleTheme: vi.fn(),
    onNewGame: vi.fn(),
    showNewGame: true,
    ...overrides,
  };
  render(<Header {...props} />);
  return props;
}

describe('Header', () => {
  it('renders the logo and a working sound toggle', async () => {
    const user = userEvent.setup();
    const props = renderHeader();
    expect(screen.getByText('CHESS')).toBeInTheDocument();
    const toggle = screen.getByTestId('sound-toggle');
    expect(toggle).toHaveAttribute('aria-label', 'Turn sound off');
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await user.click(toggle);
    expect(props.onToggleSound).toHaveBeenCalledTimes(1);
  });

  it('reflects a disabled sound preference', () => {
    renderHeader({ soundEnabled: false });
    expect(screen.getByTestId('sound-toggle')).toHaveAttribute('aria-label', 'Turn sound on');
  });

  it('cycles the theme and requests a new game', async () => {
    const user = userEvent.setup();
    const props = renderHeader();
    await user.click(screen.getByTestId('theme-toggle'));
    expect(props.onCycleTheme).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('theme-toggle')).toHaveAccessibleName(/Sage/);
    await user.click(screen.getByRole('button', { name: 'New game' }));
    expect(props.onNewGame).toHaveBeenCalledTimes(1);
  });

  it('hides New game on the start screen', () => {
    renderHeader({ showNewGame: false });
    expect(screen.queryByRole('button', { name: 'New game' })).not.toBeInTheDocument();
  });
});
