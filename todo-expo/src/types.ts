export type Repeat = '' | 'Daily' | 'Weekly' | 'Monthly' | 'Yearly';

export interface Step { id: string; text: string; done: boolean }

export interface Attachment {
  id: string;
  name: string;
  uri: string;
  size?: number;
  mimeType?: string;
}

export interface Task {
  id: string;
  title: string;
  listId: string;
  important: boolean;
  /** ISO date (YYYY-MM-DD) the task was added to My Day; shown only while it equals today. */
  myDayDate: string;
  due: string;      // YYYY-MM-DD or ''
  reminder: string; // HH:mm or ''
  notificationId?: string;
  repeat: Repeat;
  note: string;
  steps: Step[];
  categories?: string[];
  attachments?: Attachment[];
  done: boolean;
  createdAt: number;
  updatedAt: number;
}

export type SortKey = 'default' | 'importance' | 'due' | 'created' | 'alpha';

export interface TaskList {
  id: string;
  name: string;
  group: string;
  color?: string;
  backgroundImage?: string;
  isChecklist?: boolean;
  sortBy?: SortKey;
  hideCompleted?: boolean;
}

export type BadgeMode = 'off' | 'myday' | 'dueToday';

export interface AppSettings {
  darkMode: boolean;
  soundOnComplete: boolean;
  badgeMode: BadgeMode;
  maxAttachmentMB: number;
  appThemeId: string;
  showImportant: boolean;
  showPlanned: boolean;
  showCompleted: boolean;
  showAll: boolean;
}

export interface CategoryDef {
  name: string;
  color: string;
}

export interface AppData {
  schemaVersion?: number;
  lists: TaskList[];
  tasks: Task[];
  customCategories?: CategoryDef[];
  settings?: AppSettings;
}

export type SmartKey = 'myday' | 'important' | 'planned' | 'completed' | 'all';

export type Route =
  | { name: 'home' }
  | { name: 'list'; smart?: SmartKey; listId?: string }
  | { name: 'task'; taskId: string; from: { smart?: SmartKey; listId?: string } }
  | { name: 'settings' }
  | { name: 'import' };
