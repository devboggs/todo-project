export interface ImportedTask {
  title: string;
  listName: string;
  important: boolean;
  done: boolean;
  due: string; // YYYY-MM-DD or ''
  note: string;
  myDay: boolean;
  steps: { text: string; done: boolean }[];
}

export interface ImportedBundle {
  lists: string[];
  tasks: ImportedTask[];
}

function normDate(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const m = raw.trim().match(/^(\d{4}-\d{2}-\d{2})/);
  if (m) return m[1];
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function parseCSVLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

function fromGraphTask(item: Record<string, unknown>, fallbackList: string): ImportedTask | null {
  const title = String(item.title ?? item.subject ?? item.name ?? '').trim();
  if (!title) return null;
  const dueObj = item.dueDateTime as Record<string, unknown> | undefined;
  const bodyObj = item.body as Record<string, unknown> | undefined;
  const checklist = Array.isArray(item.checklistItems) ? item.checklistItems : [];
  const steps = checklist
    .map(c => {
      const rec = c as Record<string, unknown>;
      const text = String(rec.displayName ?? rec.text ?? '').trim();
      return text ? { text, done: Boolean(rec.isChecked ?? rec.done) } : null;
    })
    .filter((x): x is { text: string; done: boolean } => x !== null);

  return {
    title,
    listName: String(item.listName ?? item.list ?? fallbackList).trim() || 'Tasks',
    important: String(item.importance ?? '').toLowerCase() === 'high' || Boolean(item.important),
    done: String(item.status ?? '').toLowerCase() === 'completed' || Boolean(item.done),
    due: normDate(dueObj?.dateTime ?? item.due ?? item.dueDate),
    note: String(bodyObj?.content ?? item.note ?? '').trim(),
    myDay: Boolean(item.myDay),
    steps,
  };
}

function parseJSON(raw: string): ImportedBundle {
  const parsed = JSON.parse(raw) as unknown;
  const tasks: ImportedTask[] = [];

  const pushTask = (item: unknown, listName: string) => {
    if (item && typeof item === 'object') {
      const t = fromGraphTask(item as Record<string, unknown>, listName);
      if (t) tasks.push(t);
    }
  };

  const rawLists = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as Record<string, unknown>).value)
      ? ((parsed as Record<string, unknown>).value as unknown[])
      : parsed && typeof parsed === 'object' && Array.isArray((parsed as Record<string, unknown>).tasks)
        ? ((parsed as Record<string, unknown>).tasks as unknown[])
        : [];

  for (const entry of rawLists) {
    if (entry && typeof entry === 'object' && Array.isArray((entry as Record<string, unknown>).tasks)) {
      const rec = entry as Record<string, unknown>;
      const lname = String(rec.displayName ?? rec.name ?? 'Tasks').trim() || 'Tasks';
      for (const t of rec.tasks as unknown[]) pushTask(t, lname);
    } else {
      pushTask(entry, 'Tasks');
    }
  }

  const lists = [...new Set(tasks.map(t => t.listName))];
  return { lists, tasks };
}

function parseCSV(lines: string[]): ImportedBundle {
  const headers = parseCSVLine(lines[0]).map(h => h.toLowerCase());
  const idx = (...names: string[]) => headers.findIndex(h => names.some(n => h.includes(n)));
  const iTitle = idx('title', 'subject', 'task');
  if (iTitle === -1) return { lists: [], tasks: [] };

  const iList = idx('list', 'folder', 'category');
  const iDue = idx('due');
  const iImp = idx('important', 'priority');
  const iDone = idx('done', 'completed', 'status');
  const iNote = idx('note', 'body', 'description');
  const iMyDay = idx('my day', 'myday');

  const tasks: ImportedTask[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCSVLine(lines[i]);
    const title = (cols[iTitle] ?? '').trim();
    if (!title) continue;
    const status = (iDone >= 0 ? cols[iDone] : '').toLowerCase();
    const imp = (iImp >= 0 ? cols[iImp] : '').toLowerCase();
    tasks.push({
      title,
      listName: (iList >= 0 ? cols[iList] : '').trim() || 'Tasks',
      important: imp === 'high' || imp === 'true' || imp === '1' || imp === 'yes',
      done: status === 'completed' || status === 'done' || status === 'true' || status === '1',
      due: iDue >= 0 ? normDate(cols[iDue]) : '',
      note: iNote >= 0 ? (cols[iNote] ?? '').trim() : '',
      myDay: iMyDay >= 0 ? ['true', '1', 'yes'].includes((cols[iMyDay] ?? '').toLowerCase()) : false,
      steps: [],
    });
  }
  return { lists: [...new Set(tasks.map(t => t.listName))], tasks };
}

/** Parse Microsoft To Do JSON, CSV, or plain-text/Markdown checklists. */
export function parseImportText(raw: string): ImportedBundle {
  const text = raw.trim();
  if (!text) return { lists: [], tasks: [] };

  if (text.startsWith('{') || text.startsWith('[')) {
    try {
      return parseJSON(text);
    } catch {
      return { lists: [], tasks: [] };
    }
  }

  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  if (lines.length >= 2 && lines[0].includes(',') && parseCSV([lines[0], lines[1]]).tasks.length >= 0) {
    const csv = parseCSV(lines);
    if (csv.tasks.length > 0) return csv;
  }

  const tasks: ImportedTask[] = [];
  let curList = 'Imported';
  for (const line of lines) {
    if (line.startsWith('#')) {
      curList = line.replace(/^#+\s*/, '').trim() || 'Imported';
      continue;
    }
    const md = line.match(/^[-*]\s*\[([ xX])\]\s*(.+)$/);
    const title = md ? md[2].trim() : line.replace(/^[-*]\s+/, '').trim();
    if (!title) continue;
    tasks.push({
      title,
      listName: curList,
      important: false,
      done: md ? md[1].toLowerCase() === 'x' : false,
      due: '',
      note: '',
      myDay: false,
      steps: [],
    });
  }
  return { lists: [...new Set(tasks.map(t => t.listName))], tasks };
}
