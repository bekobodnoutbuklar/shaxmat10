import type { BoardTheme, BoardThemeDefinition } from '../types/chess';

export const BOARD_THEMES: BoardThemeDefinition[] = [
  { id: 'sage', label: 'Sage', light: '#f1efe3', dark: '#7c9c78' },
  { id: 'slate', label: 'Slate', light: '#e7ecf2', dark: '#8497ab' },
  { id: 'sand', label: 'Sand', light: '#f3e3c8', dark: '#be8d5e' },
];

export const DEFAULT_THEME: BoardTheme = 'sage';

export function getTheme(id: BoardTheme): BoardThemeDefinition {
  return BOARD_THEMES.find((theme) => theme.id === id) ?? BOARD_THEMES[0]!;
}
