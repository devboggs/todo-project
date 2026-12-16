import type { AppData, AppSettings, Attachment, SmartKey, SortKey, Task, TaskList } from './types';
import type { ImportedBundle } from './importer';
import { nextDue, todayISO } from './dates';

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export const DEFAULT_SETTINGS: AppSettings = {
  darkMode: false,
  soundOnComplete: true,
  badgeMode: 'myday',
  maxAttachmentMB: 100,
  showImportant: true,
  showPlanned: true,
  showCompleted: true,
  showAll: true,
};

export function isAttachmentWithinLimit(sizeBytes: number | undefined, maxMB: number): boolean {
  if (sizeBytes === undefined || sizeBytes < 0) return true;
  return sizeBytes <= maxMB * 1024 * 1024;
}

export const SMART: { key: SmartKey; icon: string; name: string }[] = [
  { key: 'myday', icon: '☀️', name: 'My Day' },
  { key: 'important', icon: '⭐', name: 'Important' },
  { key: 'planned', icon: '📅', name: 'Planned' },
  { key: 'completed', icon: '✅', name: 'Completed' },
  { key: 'all', icon: '♾️', name: 'All tasks' },
];

export function inSmart(key: SmartKey, t: Task, today = todayISO()): boolean {
  switch (key) {
    case 'myday': return t.myDayDate === today;
    case 'important': return t.important;
    case 'planned': return !!t.due;
    case 'completed': return t.done;
    case 'all': return true;
  }
}

export function sortTasks(tasks: Task[], sortBy: SortKey = 'default'): Task[] {
  if (sortBy === 'default') return tasks;
  const copy = [...tasks];
  switch (sortBy) {
    case 'importance':
      return copy.sort((a, b) => Number(b.important) - Number(a.important) || b.createdAt - a.createdAt);
    case 'due':
      return copy.sort((a, b) => {
        if (!a.due && !b.due) return 0;
        if (!a.due) return 1;
        if (!b.due) return -1;
        return a.due.localeCompare(b.due);
      });
    case 'created':
      return copy.sort((a, b) => b.createdAt - a.createdAt);
    case 'alpha':
      return copy.sort((a, b) => a.title.localeCompare(b.title));
  }
}

export function searchTasks(tasks: Task[], query: string): Task[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return tasks.filter(
    t =>
      t.title.toLowerCase().includes(q) ||
      t.note.toLowerCase().includes(q) ||
      t.steps.some(s => s.text.toLowerCase().includes(q))
  );
}

/** Open tasks due today or overdue that are not yet in My Day. */
export function getMyDaySuggestions(tasks: Task[], today = todayISO()): Task[] {
  return tasks.filter(t => !t.done && t.myDayDate !== today && !!t.due && t.due <= today);
}

const blank = (title: string, listId: string, extra: Partial<Task> = {}): Task => ({
  id: uid(), title, listId, important: false, myDayDate: '', due: '', reminder: '',
  repeat: '', note: '', steps: [], attachments: [], done: false, createdAt: Date.now(), updatedAt: Date.now(), ...extra,
});

export const seed = (): AppData => ({
  lists: [
    { id: 'tasks', name: 'Tasks', group: '', color: '#2564cf' },
    { id: 'personal', name: 'Personal', group: '', color: '#038387' },
    { id: 'groceries', name: 'Groceries', group: 'Home', color: '#107c10' },
    { id: 'work', name: 'Work', group: '', color: '#5c2d91' },
  ],
  tasks: [
    blank('Welcome! Tap me to see steps, reminders and repeats', 'personal', {
      myDayDate: todayISO(),
      steps: [{ id: uid(), text: 'Try a step', done: false }],
    }),
    blank('Buy milk & eggs', 'groceries', { myDayDate: todayISO() }),
  ],
  settings: { ...DEFAULT_SETTINGS },
});

export type Action =
  | { type: 'load'; data: AppData }
  | { type: 'addTask'; title: string; listId: string; smart?: SmartKey }
  | { type: 'updateTask'; id: string; patch: Partial<Task> }
  | { type: 'toggleDone'; id: string }
  | { type: 'duplicateTask'; id: string }
  | { type: 'deleteTask'; id: string }
  | { type: 'addList'; name: string; group?: string }
  | { type: 'renameList'; id: string; name: string }
  | { type: 'setListGroup'; id: string; group: string }
  | { type: 'updateList'; id: string; patch: Partial<TaskList> }
  | { type: 'deleteList'; id: string }
  | { type: 'addStep'; id: string; text: string }
  | { type: 'updateStep'; id: string; stepId: string; text: string }
  | { type: 'toggleStep'; id: string; stepId: string }
  | { type: 'deleteStep'; id: string; stepId: string }
  | { type: 'promoteStep'; id: string; stepId: string }
  | { type: 'addAttachment'; id: string; attachment: Attachment }
  | { type: 'removeAttachment'; id: string; attachmentId: string }
  | { type: 'updateSettings'; patch: Partial<AppSettings> }
  | { type: 'importBundle'; bundle: ImportedBundle };

export function reducer(s: AppData, a: Action): AppData {
  const mapTask = (id: string, f: (t: Task) => Task) =>
    ({ ...s, tasks: s.tasks.map(t => (t.id === id ? { ...f(t), updatedAt: Date.now() } : t)) });

  switch (a.type) {
    case 'load':
      return { ...a.data, settings: { ...DEFAULT_SETTINGS, ...a.data.settings } };
    case 'addTask': {
      const extra: Partial<Task> = {};
      if (a.smart === 'myday') extra.myDayDate = todayISO();
      if (a.smart === 'important') extra.important = true;
      if (a.smart === 'planned') extra.due = todayISO();
      return { ...s, tasks: [...s.tasks, blank(a.title, a.listId, extra)] };
    }
    case 'updateTask': return mapTask(a.id, t => ({ ...t, ...a.patch }));
    case 'toggleDone': {
      const t = s.tasks.find(x => x.id === a.id);
      if (!t) return s;
      if (!t.done && t.repeat) {
        const next = blank(t.title, t.listId, {
          ...t,
          id: uid(),
          done: false,
          notificationId: undefined,
          due: nextDue(t.due, t.repeat),
          steps: t.steps.map(x => ({ ...x, id: uid(), done: false })),
        });
        const updated = mapTask(a.id, x => ({ ...x, done: true, notificationId: undefined }));
        return { ...updated, tasks: [...updated.tasks, next] };
      }
      return mapTask(a.id, x => ({ ...x, done: !x.done }));
    }
    case 'duplicateTask': {
      const t = s.tasks.find(x => x.id === a.id);
      if (!t) return s;
      const copy = blank(`${t.title} (copy)`, t.listId, {
        ...t,
        title: `${t.title} (copy)`,
        id: uid(),
        done: false,
        notificationId: undefined,
        steps: t.steps.map(x => ({ ...x, id: uid(), done: false })),
        attachments: [...(t.attachments ?? [])],
      });
      return { ...s, tasks: [...s.tasks, copy] };
    }
    case 'deleteTask': return { ...s, tasks: s.tasks.filter(t => t.id !== a.id) };
    case 'addList': return { ...s, lists: [...s.lists, { id: uid(), name: a.name, group: a.group ?? '', color: '#2564cf' } as TaskList] };
    case 'renameList': {
      const name = a.name.trim();
      if (!name) return s;
      return { ...s, lists: s.lists.map(l => (l.id === a.id ? { ...l, name } : l)) };
    }
    case 'setListGroup': return { ...s, lists: s.lists.map(l => (l.id === a.id ? { ...l, group: a.group.trim() } : l)) };
    case 'updateList': return { ...s, lists: s.lists.map(l => (l.id === a.id ? { ...l, ...a.patch } : l)) };
    case 'deleteList': {
      if (s.lists.length <= 1) return s;
      return {
        ...s,
        lists: s.lists.filter(l => l.id !== a.id),
        tasks: s.tasks.filter(t => t.listId !== a.id),
      };
    }
    case 'addStep': return mapTask(a.id, t => ({ ...t, steps: [...t.steps, { id: uid(), text: a.text, done: false }] }));
    case 'updateStep': {
      const text = a.text.trim();
      if (!text) return s;
      return mapTask(a.id, t => ({ ...t, steps: t.steps.map(x => (x.id === a.stepId ? { ...x, text } : x)) }));
    }
    case 'toggleStep': return mapTask(a.id, t => ({ ...t, steps: t.steps.map(x => (x.id === a.stepId ? { ...x, done: !x.done } : x)) }));
    case 'deleteStep': return mapTask(a.id, t => ({ ...t, steps: t.steps.filter(x => x.id !== a.stepId) }));
    case 'promoteStep': {
      const t = s.tasks.find(x => x.id === a.id);
      const step = t?.steps.find(x => x.id === a.stepId);
      if (!t || !step) return s;
      const promoted = blank(step.text, t.listId, { done: step.done });
      const updated = mapTask(a.id, x => ({ ...x, steps: x.steps.filter(st => st.id !== a.stepId) }));
      return { ...updated, tasks: [...updated.tasks, promoted] };
    }
    case 'addAttachment':
      return mapTask(a.id, t => ({ ...t, attachments: [...(t.attachments ?? []), a.attachment] }));
    case 'removeAttachment':
      return mapTask(a.id, t => ({ ...t, attachments: (t.attachments ?? []).filter(x => x.id !== a.attachmentId) }));
    case 'updateSettings':
      return { ...s, settings: { ...DEFAULT_SETTINGS, ...s.settings, ...a.patch } };
    case 'importBundle': {
      const lists = [...s.lists];
      const findOrCreateList = (name: string) => {
        const clean = name.trim() || 'Tasks';
        const existing = lists.find(l => l.name.toLowerCase() === clean.toLowerCase());
        if (existing) return existing.id;
        const created: TaskList = { id: uid(), name: clean, group: '', color: '#2564cf' };
        lists.push(created);
        return created.id;
      };
      const today = todayISO();
      const importedTasks = a.bundle.tasks.map(t =>
        blank(t.title, findOrCreateList(t.listName), {
          important: t.important,
          done: t.done,
          due: t.due,
          note: t.note,
          myDayDate: t.myDay ? today : '',
          steps: t.steps.map(st => ({ id: uid(), text: st.text, done: st.done })),
        })
      );
      return { ...s, lists, tasks: [...s.tasks, ...importedTasks] };
    }
  }
}
