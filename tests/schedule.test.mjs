import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DAYS, unlockAt, isUnlocked, todayDoor, unlockLabel } from '../js/schedule.js';

test('unlockLabel names weekday, date and time in German', () => {
  assert.equal(unlockLabel(1), 'Dienstag, 1.12., 17:00 Uhr');
  assert.equal(unlockLabel(5), 'Samstag, 5.12., 05:00 Uhr');
});

const at = (d, h = 0, m = 0) => new Date(2026, 11, d, h, m);

test('evening door 1 opens at 17:00 on Dec 1', () => {
  assert.equal(isUnlocked(1, at(1, 16, 59)), false);
  assert.equal(isUnlocked(1, at(1, 17, 0)), true);
});

test('morning door 4 opens at 05:00 on Dec 4', () => {
  assert.equal(isUnlocked(4, at(4, 4, 59)), false);
  assert.equal(isUnlocked(4, at(4, 5, 0)), true);
});

test('door 2 moved to the morning (Sven has a Christmas party that evening)', () => {
  assert.equal(DAYS[2].slot, 'morning');
  assert.equal(isUnlocked(2, at(2, 4, 59)), false);
  assert.equal(isUnlocked(2, at(2, 5, 0)), true);
});

test('past doors stay open after midnight', () => {
  assert.equal(isUnlocked(2, at(3, 0, 30)), true);
});

test('Christmas Eve door opens at 05:00 and is locked in November', () => {
  assert.equal(isUnlocked(24, at(24, 5, 0)), true);
  assert.equal(isUnlocked(24, new Date(2026, 10, 30, 12)), false);
});

test('every door is open in January 2027', () => {
  for (let d = 1; d <= 24; d++) assert.equal(isUnlocked(d, new Date(2027, 0, 5)), true);
});

test('unlockAt returns local time of the slot', () => {
  assert.equal(unlockAt(1).getTime(), at(1, 17).getTime());
  assert.equal(unlockAt(5).getTime(), at(5, 5).getTime());
});

test('schedule has 24 doors with the agreed mix', () => {
  assert.equal(Object.keys(DAYS).length, 24);
  const count = (slot, mode) => Object.values(DAYS).filter(x => x.slot === slot && x.mode === mode).length;
  assert.equal(count('morning', 'together'), 10);
  assert.equal(count('evening', 'together'), 6);
  assert.equal(count('evening', 'olivia'), 7);
  assert.equal(count('morning', 'finale'), 1);
});

test('openers follow the plan', () => {
  assert.equal(DAYS[2].opener, 'Sven');
  assert.equal(DAYS[9].opener, 'Olivia');
  assert.equal(DAYS[24].opener, 'beide');
  for (const d of [1, 3, 8, 10, 15, 17, 22]) assert.equal(DAYS[d].opener, 'Olivia');
});

test('todayDoor returns the date of December 1-24 only', () => {
  assert.equal(todayDoor(at(5, 10)), 5);
  assert.equal(todayDoor(new Date(2026, 10, 30)), null);
  assert.equal(todayDoor(at(25)), null);
});
