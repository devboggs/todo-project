import { Platform } from 'react-native';

export interface ScenicTheme {
  id: string;
  name: string;
  category: 'soothing' | 'contrast';
  accent: string;
  darkAccent: string;
  stops: readonly [string, string, string];
  darkStops: readonly [string, string, string];
  sun: string;
  hill1: string;
  hill2: string;
}

export const CURATED_THEMES: ScenicTheme[] = [
  // 5 Soothing Themes
  {
    id: 'tidyday-dawn',
    name: 'TidyDay Dawn',
    category: 'soothing',
    accent: '#0E7490',
    darkAccent: '#2DD4BF',
    stops: ['#1E3C72', '#0E7490', '#F59E0B'],
    darkStops: ['#0B172E', '#0A3B4C', '#4A2E0B'],
    sun: '#FDE68A',
    hill1: 'rgba(15,35,66,0.24)',
    hill2: 'rgba(15,35,66,0.40)',
  },
  {
    id: 'alpine-mist',
    name: 'Alpine Mist',
    category: 'soothing',
    accent: '#2D6A4F',
    darkAccent: '#6EE7B7',
    stops: ['#1B4332', '#2D6A4F', '#74C69D'],
    darkStops: ['#0A1F16', '#143828', '#1F4D36'],
    sun: '#D8F3DC',
    hill1: 'rgba(12,36,24,0.25)',
    hill2: 'rgba(12,36,24,0.42)',
  },
  {
    id: 'seafoam-breeze',
    name: 'Seafoam Breeze',
    category: 'soothing',
    accent: '#2A9D8F',
    darkAccent: '#5EEAD4',
    stops: ['#0F4C5C', '#2A9D8F', '#E9C46A'],
    darkStops: ['#07232B', '#114540', '#3F3519'],
    sun: '#FEF3C7',
    hill1: 'rgba(10,45,54,0.24)',
    hill2: 'rgba(10,45,54,0.40)',
  },
  {
    id: 'twilight-lavender',
    name: 'Twilight Lavender',
    category: 'soothing',
    accent: '#5A4E7C',
    darkAccent: '#C4B5FD',
    stops: ['#3C1642', '#5A4E7C', '#B8B8D1'],
    darkStops: ['#1B0B1F', '#2B2340', '#3B3654'],
    sun: '#EDE9FE',
    hill1: 'rgba(35,16,46,0.25)',
    hill2: 'rgba(35,16,46,0.42)',
  },
  {
    id: 'warm-linen',
    name: 'Warm Linen',
    category: 'soothing',
    accent: '#9C6644',
    darkAccent: '#FDBA74',
    stops: ['#4A3728', '#9C6644', '#DDB892'],
    darkStops: ['#1F1711', '#3E281B', '#543A26'],
    sun: '#FEF3C7',
    hill1: 'rgba(46,32,20,0.25)',
    hill2: 'rgba(46,32,20,0.42)',
  },
  // 4 High-Contrast Themes
  {
    id: 'donespark',
    name: 'DoneSpark',
    category: 'contrast',
    accent: '#E11D48',
    darkAccent: '#FB923C',
    stops: ['#312E81', '#E11D48', '#F97316'],
    darkStops: ['#16143E', '#570D24', '#662C08'],
    sun: '#FACC15',
    hill1: 'rgba(24,20,56,0.30)',
    hill2: 'rgba(24,20,56,0.48)',
  },
  {
    id: 'cobalt-volt',
    name: 'Cobalt Volt',
    category: 'contrast',
    accent: '#2563EB',
    darkAccent: '#38BDF8',
    stops: ['#0F172A', '#2563EB', '#06B6D4'],
    darkStops: ['#080E1C', '#102A63', '#084152'],
    sun: '#A3E635',
    hill1: 'rgba(10,16,34,0.30)',
    hill2: 'rgba(10,16,34,0.50)',
  },
  {
    id: 'crimson-ember',
    name: 'Crimson Ember',
    category: 'contrast',
    accent: '#B91C1C',
    darkAccent: '#F87171',
    stops: ['#18181B', '#B91C1C', '#F59E0B'],
    darkStops: ['#0D0D10', '#4A0D0D', '#593607'],
    sun: '#FEF08A',
    hill1: 'rgba(20,14,16,0.30)',
    hill2: 'rgba(20,14,16,0.48)',
  },
  {
    id: 'emerald-punch',
    name: 'Emerald Punch',
    category: 'contrast',
    accent: '#059669',
    darkAccent: '#4ADE80',
    stops: ['#052E16', '#059669', '#84CC16'],
    darkStops: ['#03170B', '#06402D', '#2D4A0A'],
    sun: '#FDE047',
    hill1: 'rgba(5,32,16,0.30)',
    hill2: 'rgba(5,32,16,0.48)',
  },
];

export const DEFAULT_MY_DAY_THEME = CURATED_THEMES[0]; // TidyDay Dawn

export const WEBSITE_THEME_IDS = ['tidyday-dawn', 'alpine-mist', 'seafoam-breeze', 'donespark'] as const;
export const WEBSITE_THEMES: ScenicTheme[] = CURATED_THEMES.filter(t =>
  (WEBSITE_THEME_IDS as readonly string[]).includes(t.id)
);

export function findThemeById(id: string | undefined): ScenicTheme {
  return CURATED_THEMES.find(t => t.id === id) ?? DEFAULT_MY_DAY_THEME;
}

export const CATEGORIES: { name: string; color: string }[] = [
  { name: 'Work', color: '#2564cf' },
  { name: 'Personal', color: '#0e7490' },
  { name: 'Errands', color: '#ca5010' },
  { name: 'Health', color: '#107c10' },
  { name: 'Finance', color: '#7843b6' },
];

export function getCategoryColor(name: string): string {
  return CATEGORIES.find(c => c.name.toLowerCase() === name.toLowerCase())?.color ?? '#64748b';
}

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

export const MY_DAY_GRADIENT = ['#1E3C72', '#0E7490'] as const;

export function findScenicTheme(hex: string | undefined): ScenicTheme {
  const curated = CURATED_THEMES.find(t => t.accent.toLowerCase() === (hex ?? '').toLowerCase());
  if (curated) return curated;
  const lc = LIST_COLORS.find(c => c.hex.toLowerCase() === (hex ?? '').toLowerCase());
  if (lc) {
    return {
      id: lc.name.toLowerCase(),
      name: lc.name,
      category: 'soothing',
      accent: lc.hex,
      darkAccent: lc.hex,
      stops: [lc.grad[0], lc.hex, lc.grad[1]],
      darkStops: ['#12151c', '#181e2a', '#222b3a'],
      sun: '#FDE68A',
      hill1: 'rgba(15,23,42,0.20)',
      hill2: 'rgba(15,23,42,0.36)',
    };
  }
  return DEFAULT_MY_DAY_THEME;
}

export function getListGradient(hex: string | undefined, dark: boolean): readonly [string, string] {
  if (dark) return ['#1c1c21', '#141417'];
  const match = LIST_COLORS.find(c => c.hex === hex);
  return match ? match.grad : LIST_COLORS[0].grad;
}

export const colors = {
  bg: '#f4f5f7',
  card: '#ffffff',
  text: '#141a24',
  muted: '#6c788a',
  accent: '#0E7490',
  danger: '#c4314b',
  star: '#c0c8d4',
  border: '#e2e6ed',
};

export function getPalette(dark: boolean) {
  if (!dark) return colors;
  return {
    bg: '#12151c',
    card: '#1c212b',
    text: '#f1f5f9',
    muted: '#8b97a8',
    accent: '#2dd4bf',
    danger: '#f26d7d',
    star: '#6e7787',
    border: '#2b3240',
  };
}

export const cardShadow = Platform.select({
  ios: { shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
  android: { elevation: 2 },
  default: { boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
});
