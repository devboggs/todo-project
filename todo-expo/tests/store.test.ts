import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, todayISO } from '../src/dates';
import { CURRENT_SCHEMA_VERSION, getMyDaySuggestions, groupPlannedTasks, inSmart, isAttachmentWithinLimit, migrateData, reducer, searchTasks, seed, sortTasks } from '../src/storeLogic';

describe('store reducer & selectors', () => {
  it('adds, updates, and deletes tasks', () => {
    let state = seed();
    const initialCount = state.tasks.length;
    state = reducer(state, { type: 'addTask', title: 'Write tests', listId: 'work', smart: 'important' });
    assert.equal(state.tasks.length, initialCount + 1);
    const added = state.tasks[state.tasks.length - 1];
    assert.equal(added.important, true);

    state = reducer(state, { type: 'updateTask', id: added.id, patch: { note: 'Run node --test' } });
    assert.equal(state.tasks.find(t => t.id === added.id)?.note, 'Run node --test');

    state = reducer(state, { type: 'deleteTask', id: added.id });
    assert.equal(state.tasks.length, initialCount);
  });

  it('spawns next occurrence when completing a repeating task', () => {
    const today = todayISO();
    let state = seed();
    state = reducer(state, { type: 'addTask', title: 'Standup', listId: 'work', smart: 'planned' });
    const t = state.tasks[state.tasks.length - 1];
    state = reducer(state, { type: 'updateTask', id: t.id, patch: { repeat: 'Daily', notificationId: 'old-notif' } });
    state = reducer(state, { type: 'addStep', id: t.id, text: 'Prep notes' });
    const stepId = state.tasks.find(x => x.id === t.id)!.steps[0].id;
    state = reducer(state, { type: 'toggleStep', id: t.id, stepId });

    const beforeCount = state.tasks.length;
    state = reducer(state, { type: 'toggleDone', id: t.id });
    assert.equal(state.tasks.length, beforeCount + 1);

    const completed = state.tasks.find(x => x.id === t.id)!;
    const spawned = state.tasks[state.tasks.length - 1];
    assert.equal(completed.done, true);
    assert.equal(completed.notificationId, undefined);
    assert.equal(spawned.done, false);
    assert.equal(spawned.due, addDays(today, 1));
    assert.equal(spawned.steps[0].done, false);
  });

  it('renames, groups, and deletes lists (keeping at least one list)', () => {
    let state = seed();
    state = reducer(state, { type: 'renameList', id: 'work', name: 'Office' });
    assert.equal(state.lists.find(l => l.id === 'work')?.name, 'Office');

    state = reducer(state, { type: 'setListGroup', id: 'work', group: 'Career' });
    assert.equal(state.lists.find(l => l.id === 'work')?.group, 'Career');

    state = reducer(state, { type: 'deleteList', id: 'daily-checklist' });
    assert.equal(state.lists.some(l => l.id === 'daily-checklist'), false);
    assert.equal(state.tasks.some(t => t.listId === 'daily-checklist'), false);

    // Deleting down to 1 list is allowed, deleting the last remaining list is blocked
    state = reducer(state, { type: 'deleteList', id: 'weekly-checklist' });
    state = reducer(state, { type: 'deleteList', id: 'work' });
    state = reducer(state, { type: 'deleteList', id: 'personal' });
    assert.equal(state.lists.length, 1);
    state = reducer(state, { type: 'deleteList', id: state.lists[0].id });
    assert.equal(state.lists.length, 1);
  });

  it('adds, edits, toggles, and deletes steps', () => {
    let state = seed();
    const id = state.tasks[0].id;
    state = reducer(state, { type: 'addStep', id, text: 'Draft' });
    const step = state.tasks[0].steps[state.tasks[0].steps.length - 1];
    state = reducer(state, { type: 'updateStep', id, stepId: step.id, text: 'Final' });
    assert.equal(state.tasks[0].steps.find(s => s.id === step.id)?.text, 'Final');

    // Steps maintain their completion state when parent task is marked done and undone
    state = reducer(state, { type: 'toggleStep', id, stepId: step.id });
    assert.equal(state.tasks[0].steps.find(s => s.id === step.id)?.done, true);
    state = reducer(state, { type: 'toggleDone', id });
    assert.equal(state.tasks[0].done, true);
    assert.equal(state.tasks[0].steps.find(s => s.id === step.id)?.done, true);
    state = reducer(state, { type: 'toggleDone', id });
    assert.equal(state.tasks[0].done, false);
    assert.equal(state.tasks[0].steps.find(s => s.id === step.id)?.done, true);

    state = reducer(state, { type: 'deleteStep', id, stepId: step.id });
    assert.equal(state.tasks[0].steps.some(s => s.id === step.id), false);
  });

  it('filters smart views, search, and My Day suggestions', () => {
    const today = todayISO();
    let state = seed();
    state = reducer(state, { type: 'addTask', title: 'Overdue tax', listId: 'personal' });
    const overdue = state.tasks[state.tasks.length - 1];
    state = reducer(state, { type: 'updateTask', id: overdue.id, patch: { due: addDays(today, -2), note: 'IRS form' } });
    const updatedOverdue = state.tasks.find(t => t.id === overdue.id)!;

    assert.equal(inSmart('myday', updatedOverdue, today), false);
    assert.equal(inSmart('planned', updatedOverdue, today), true);
    assert.equal(getMyDaySuggestions(state.tasks, today).some(t => t.id === overdue.id), true);
    assert.equal(searchTasks(state.tasks, 'irs').length, 1);
    assert.equal(searchTasks(state.tasks, 'try a step').length, 1);
  });

  it('duplicates tasks, promotes steps, sorts, attaches files, and updates settings', () => {
    let state = seed();
    const orig = state.tasks[0];
    const stepId = orig.steps[0].id;

    state = reducer(state, { type: 'duplicateTask', id: orig.id });
    assert.equal(state.tasks.some(t => t.title === `${orig.title} (copy)`), true);

    const beforeLen = state.tasks.length;
    state = reducer(state, { type: 'promoteStep', id: orig.id, stepId });
    assert.equal(state.tasks.length, beforeLen + 1);
    assert.equal(state.tasks.find(t => t.id === orig.id)?.steps.length, 0);

    state = reducer(state, {
      type: 'addAttachment',
      id: orig.id,
      attachment: { id: 'att1', name: 'receipt.pdf', uri: 'file:///receipt.pdf' },
    });
    assert.equal(state.tasks.find(t => t.id === orig.id)?.attachments?.length, 1);
    state = reducer(state, { type: 'removeAttachment', id: orig.id, attachmentId: 'att1' });
    assert.equal(state.tasks.find(t => t.id === orig.id)?.attachments?.length, 0);

    const sorted = sortTasks(state.tasks, 'alpha');
    assert.equal(sorted[0].title <= sorted[1].title, true);

    state = reducer(state, { type: 'updateSettings', patch: { darkMode: true, badgeMode: 'dueToday', maxAttachmentMB: 512, appThemeId: 'donespark' } });
    assert.equal(state.settings?.darkMode, true);
    assert.equal(state.settings?.badgeMode, 'dueToday');
    assert.equal(state.settings?.maxAttachmentMB, 512);
    assert.equal(state.settings?.appThemeId, 'donespark');

    // Attachment size policy: 100 MB default, configurable up to 1 GB (1024 MB)
    assert.equal(isAttachmentWithinLimit(100 * 1024 * 1024, 100), true);
    assert.equal(isAttachmentWithinLimit(100 * 1024 * 1024 + 1, 100), false);
    assert.equal(isAttachmentWithinLimit(1024 * 1024 * 1024, 1024), true);
    assert.equal(isAttachmentWithinLimit(undefined, 100), true);
  });

  it('supports checklist mode: resets all checks and spawns a My Day task with steps', () => {
    let state = seed();
    const daily = state.lists.find(l => l.id === 'daily-checklist')!;
    const weekly = state.lists.find(l => l.id === 'weekly-checklist')!;
    assert.equal(daily.group, 'Checklists');
    assert.equal(daily.isChecklist, true);
    assert.equal(weekly.group, 'Checklists');
    assert.equal(weekly.isChecklist, true);

    const gTask = state.tasks.find(t => t.listId === 'daily-checklist')!;
    state = reducer(state, { type: 'toggleDone', id: gTask.id });
    assert.equal(state.tasks.find(t => t.id === gTask.id)?.done, true);

    state = reducer(state, { type: 'resetListChecks', id: 'daily-checklist' });
    assert.equal(state.tasks.find(t => t.id === gTask.id)?.done, false);

    const beforeCount = state.tasks.length;
    state = reducer(state, { type: 'spawnTaskFromList', id: 'daily-checklist' });
    assert.equal(state.tasks.length, beforeCount + 1);
    const spawned = state.tasks[state.tasks.length - 1];
    assert.equal(spawned.title, 'Daily Checklist');
    assert.equal(spawned.steps.length, 2);
    assert.equal(spawned.steps[0].text, 'Morning review');
  });

  it('migrates legacy AsyncStorage payloads to CURRENT_SCHEMA_VERSION', () => {
    assert.equal(migrateData(null), null);
    assert.equal(migrateData({ foo: 'bar' }), null);
    const legacy = {
      lists: [{ id: 'l1', name: 'Inbox' }],
      tasks: [{ id: 't1', title: 'Legacy task', listId: 'l1' }],
    };
    const migrated = migrateData(legacy)!;
    assert.equal(migrated.schemaVersion, CURRENT_SCHEMA_VERSION);
    assert.equal(migrated.lists[0].color, undefined);
    assert.equal(migrated.tasks[0].steps.length, 0);
    assert.equal(migrated.settings?.maxAttachmentMB, 100);
    assert.equal(migrated.settings?.appThemeId, 'tidyday-dawn');

    // v1 seed with old hardcoded colors + Home/Groceries migrates to v2 Checklists & inherits global theme
    const v1 = {
      schemaVersion: 1,
      lists: [
        { id: 'tasks', name: 'Tasks', group: '', color: '#2564cf' },
        { id: 'groceries', name: 'Groceries', group: 'Home', color: '#107c10' },
      ],
      tasks: [{ id: 'g1', title: 'Buy milk', listId: 'groceries' }],
    };
    const v2 = migrateData(v1)!;
    assert.equal(v2.lists.find(l => l.id === 'tasks')?.color, undefined);
    assert.equal(v2.lists.some(l => l.id === 'groceries'), false);
    assert.equal(v2.lists.some(l => l.id === 'daily-checklist' && l.group === 'Checklists'), true);
    assert.equal(v2.lists.some(l => l.id === 'weekly-checklist' && l.group === 'Checklists'), true);
  });

  it('groups Planned tasks into Overdue, Today, Tomorrow, Next 7 days, Later', () => {
    const today = '2026-12-15';
    let state = seed();
    const dates = ['2026-12-10', '2026-12-15', '2026-12-16', '2026-12-20', '2027-01-05'];
    dates.forEach((due, i) => {
      state = reducer(state, { type: 'addTask', title: `T${i}`, listId: 'tasks' });
      const id = state.tasks[state.tasks.length - 1].id;
      state = reducer(state, { type: 'updateTask', id, patch: { due } });
    });
    const groups = groupPlannedTasks(state.tasks, today);
    assert.deepEqual(groups.map(g => g.title), ['Overdue', 'Today', 'Tomorrow', 'Next 7 days', 'Later']);
  });

  it('matches categories in searchTasks and resets lists/tasks via resetToSeed', () => {
    let state = seed();
    const id = state.tasks[0].id;
    state = reducer(state, { type: 'updateTask', id, patch: { categories: ['Finance', 'Work'] } });
    assert.equal(searchTasks(state.tasks, 'finance').length, 1);

    state = reducer(state, { type: 'updateSettings', patch: { darkMode: true, appThemeId: 'donespark' } });
    state = reducer(state, { type: 'addList', name: 'Temp' });
    assert.equal(state.lists.some(l => l.name === 'Temp'), true);

    state = reducer(state, { type: 'addCustomCategory', category: { name: 'Side Hustle', color: '#e11d48' } });
    assert.equal(state.customCategories?.length, 1);
    // Ignores duplicate preset or custom category names case-insensitively
    state = reducer(state, { type: 'addCustomCategory', category: { name: 'work', color: '#000' } });
    assert.equal(state.customCategories?.length, 1);

    state = reducer(state, { type: 'resetToSeed' });
    assert.equal(state.lists.some(l => l.name === 'Temp'), false);
    assert.equal(state.lists.some(l => l.id === 'daily-checklist'), true);
    assert.equal(state.settings?.darkMode, true);
    assert.equal(state.settings?.appThemeId, 'donespark');
  });
});
