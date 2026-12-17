import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { exportToCSV, exportToJSON } from '../src/exporter';
import { parseImportText } from '../src/importer';
import { CURRENT_SCHEMA_VERSION, seed } from '../src/storeLogic';

describe('exporter', () => {
  it('exports valid JSON backup containing lists, tasks, and schemaVersion', () => {
    const data = seed();
    const raw = exportToJSON(data);
    const parsed = JSON.parse(raw);
    assert.equal(parsed.schemaVersion, CURRENT_SCHEMA_VERSION);
    assert.equal(parsed.lists.length, data.lists.length);
    assert.equal(parsed.tasks.length, data.tasks.length);
  });

  it('exports CSV that round-trips through parseImportText', () => {
    const data = seed();
    data.tasks[0].title = 'Review "Q1", Q2 goals';
    data.tasks[0].important = true;
    data.tasks[0].due = '2027-02-15';
    const csv = exportToCSV(data);
    const imported = parseImportText(csv);
    assert.equal(imported.tasks.length, data.tasks.length);
    assert.equal(imported.tasks[0].title, 'Review "Q1", Q2 goals');
    assert.equal(imported.tasks[0].important, true);
    assert.equal(imported.tasks[0].due, '2027-02-15');
  });
});
