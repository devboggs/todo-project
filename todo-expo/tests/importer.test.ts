import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseImportText } from '../src/importer';
import { reducer, seed } from '../src/storeLogic';

describe('importer', () => {
  it('parses Microsoft Graph / To Do JSON with checklist steps', () => {
    const json = JSON.stringify({
      value: [
        {
          displayName: 'Travel',
          tasks: [
            {
              title: 'Book flights',
              importance: 'high',
              status: 'notStarted',
              dueDateTime: { dateTime: '2027-02-01T00:00:00Z' },
              body: { content: 'Check nonstop options' },
              checklistItems: [{ displayName: 'Compare fares', isChecked: true }],
            },
          ],
        },
      ],
    });
    const res = parseImportText(json);
    assert.deepEqual(res.lists, ['Travel']);
    assert.equal(res.tasks.length, 1);
    assert.equal(res.tasks[0].important, true);
    assert.equal(res.tasks[0].due, '2027-02-01');
    assert.equal(res.tasks[0].steps[0].done, true);
  });

  it('parses CSV with quoted commas', () => {
    const csv = [
      'Title,List,Due Date,Priority,Status,Notes',
      '"Buy milk, eggs",Groceries,2027-01-10,High,Completed,"Whole milk"',
      'Call bank,Personal,,Normal,Not Started,',
    ].join('\n');
    const res = parseImportText(csv);
    assert.equal(res.tasks.length, 2);
    assert.equal(res.tasks[0].title, 'Buy milk, eggs');
    assert.equal(res.tasks[0].done, true);
    assert.equal(res.tasks[0].important, true);
    assert.equal(res.tasks[1].listName, 'Personal');
  });

  it('parses Markdown checklists and merges into store without duplicating existing lists', () => {
    const md = '# Groceries\n- [x] Apples\n- [ ] Bread\n# Travel\n- [ ] Passport';
    const bundle = parseImportText(md);
    assert.equal(bundle.tasks.length, 3);

    const before = seed();
    const after = reducer(before, { type: 'importBundle', bundle });
    assert.equal(after.lists.filter(l => l.name === 'Groceries').length, 1);
    assert.equal(after.lists.some(l => l.name === 'Travel'), true);
    assert.equal(after.tasks.length, before.tasks.length + 3);
  });
});
