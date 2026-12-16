import type { AppData } from './types';
import { todayISO } from './dates';

function csvCell(val: string): string {
  const s = val.replace(/\r?\n/g, ' ');
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Full lossless JSON backup of lists, tasks, steps, and settings. */
export function exportToJSON(data: AppData): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      schemaVersion: data.schemaVersion ?? 1,
      lists: data.lists,
      tasks: data.tasks,
      settings: data.settings,
    },
    null,
    2
  );
}

/** Spreadsheet-friendly CSV export compatible with our Importer and Excel. */
export function exportToCSV(data: AppData, today = todayISO()): string {
  const listById = new Map(data.lists.map(l => [l.id, l.name]));
  const header = ['Title', 'List', 'Due Date', 'Important', 'Completed', 'My Day', 'Repeat', 'Steps', 'Notes'];
  const rows = data.tasks.map(t => [
    csvCell(t.title),
    csvCell(listById.get(t.listId) ?? 'Tasks'),
    csvCell(t.due),
    t.important ? 'High' : 'Normal',
    t.done ? 'Completed' : 'Not Started',
    t.myDayDate === today ? 'Yes' : 'No',
    csvCell(t.repeat),
    csvCell(t.steps.map(s => `${s.done ? '[x]' : '[ ]'} ${s.text}`).join(' | ')),
    csvCell(t.note),
  ].join(','));
  return [header.join(','), ...rows].join('\n');
}
