import type { CategoryDef } from './types';

export const CATEGORIES: CategoryDef[] = [
  { name: 'Work', color: '#2564cf' },
  { name: 'Personal', color: '#0e7490' },
  { name: 'Errands', color: '#ca5010' },
  { name: 'Health', color: '#107c10' },
  { name: 'Finance', color: '#7843b6' },
];

export function getCategoryColor(name: string): string {
  return CATEGORIES.find(c => c.name.toLowerCase() === name.toLowerCase())?.color ?? '#64748b';
}
