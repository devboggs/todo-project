import { Platform } from 'react-native';

export const LIST_COLORS = [
  { name: 'Cobalt Blue', hex: '#2564cf', grad: ['#3b7be3', '#1d4ea3'] as const },
  { name: 'Sky Blue', hex: '#0078d4', grad: ['#2b9df4', '#005a9e'] as const },
  { name: 'Ocean', hex: '#0284c7', grad: ['#38bdf8', '#0369a1'] as const },
  { name: 'Cyan', hex: '#0891b2', grad: ['#22d3ee', '#0e7490'] as const },
  { name: 'Teal', hex: '#038387', grad: ['#149ea2', '#025c5f'] as const },
  { name: 'Mint', hex: '#0d9488', grad: ['#2dd4bf', '#115e59'] as const },
  { name: 'Emerald', hex: '#107c10', grad: ['#229a22', '#0b5a0b'] as const },
  { name: 'Sage', hex: '#2e7d32', grad: ['#66bb6a', '#1b5e20'] as const },
  { name: 'Lime', hex: '#4d7c0f', grad: ['#84cc16', '#365314'] as const },
  { name: 'Amber', hex: '#ca5010', grad: ['#e06a2b', '#9a3b08'] as const },
  { name: 'Tangerine', hex: '#ea580c', grad: ['#fb923c', '#c2410c'] as const },
  { name: 'Gold', hex: '#b45309', grad: ['#f59e0b', '#92400e'] as const },
  { name: 'Coral', hex: '#e11d48', grad: ['#fb7185', '#be123c'] as const },
  { name: 'Rose', hex: '#c4314b', grad: ['#df526b', '#982238'] as const },
  { name: 'Crimson', hex: '#b91c1c', grad: ['#ef4444', '#7f1d1d'] as const },
  { name: 'Magenta', hex: '#c026d3', grad: ['#e879f9', '#86198f'] as const },
  { name: 'Plum', hex: '#881798', grad: ['#b44bc4', '#5c0f66'] as const },
  { name: 'Indigo', hex: '#5c2d91', grad: ['#7843b6', '#462073'] as const },
  { name: 'Violet', hex: '#4f46e5', grad: ['#818cf8', '#3730a3'] as const },
  { name: 'Slate', hex: '#475569', grad: ['#64748b', '#1e293b'] as const },
];

export const MY_DAY_GRADIENT = ['#2b5876', '#4e4376'] as const;

export function getListGradient(hex: string | undefined, dark: boolean): readonly [string, string] {
  if (dark) return ['#1c1c21', '#141417'];
  const match = LIST_COLORS.find(c => c.hex === hex);
  return match ? match.grad : LIST_COLORS[0].grad;
}

export const colors = {
  bg: '#f3f2f1',
  card: '#ffffff',
  text: '#111111',
  muted: '#777777',
  accent: '#2564cf',
  danger: '#c4314b',
  star: '#bbbbbb',
  border: '#e5e4e2',
};

export function getPalette(dark: boolean) {
  if (!dark) return colors;
  return {
    bg: '#161618',
    card: '#242428',
    text: '#f3f2f1',
    muted: '#9d9da6',
    accent: '#5b8ef4',
    danger: '#f26d7d',
    star: '#6e6e77',
    border: '#323238',
  };
}

export const cardShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
  android: { elevation: 2 },
  default: { boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
});
