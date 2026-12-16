import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, addMonths, addYears, label, nextDue, todayISO } from '../src/dates';

describe('dates', () => {
  it('addDays handles month/year boundaries', () => {
    assert.equal(addDays('2026-01-31', 1), '2026-02-01');
    assert.equal(addDays('2026-12-31', 1), '2027-01-01');
    assert.equal(addDays('2026-03-01', -1), '2026-02-28');
  });

  it('addMonths clamps end-of-month dates', () => {
    assert.equal(addMonths('2026-01-31', 1), '2026-02-28');
    assert.equal(addMonths('2024-01-31', 1), '2024-02-29'); // leap year
    assert.equal(addMonths('2026-03-31', 1), '2026-04-30');
  });

  it('nextDue advances past today for Daily, Weekly, Monthly, Yearly', () => {
    const today = todayISO();
    const tomorrow = addDays(today, 1);
    assert.equal(nextDue(today, 'Daily'), tomorrow);
    assert.equal(nextDue(today, 'Weekly'), addDays(today, 7));
    assert.equal(nextDue(today, 'Monthly'), addMonths(today, 1));
    assert.equal(nextDue(today, 'Yearly'), addYears(today, 1));
    assert.equal(addYears('2024-02-29', 1), '2025-02-28');
    assert.equal(nextDue('2020-01-01', 'Daily') > today, true);
    assert.equal(nextDue(today, ''), today);
  });

  it('label formats Today, Tomorrow, Overdue, and future dates', () => {
    const today = todayISO();
    assert.equal(label(''), '');
    assert.equal(label(today), 'Today');
    assert.equal(label(addDays(today, 1)), 'Tomorrow');
    assert.equal(label(addDays(today, -1)), `Overdue · ${addDays(today, -1)}`);
    const future = addDays(today, 5);
    assert.equal(label(future), future);
  });
});
