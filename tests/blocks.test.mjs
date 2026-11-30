import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateDoor } from '../tools/schema.js';
import { revealText, revealHtml } from '../js/blocks/reveal.js';

test('revealHtml keeps the answer literal inside template formatting', () => {
  const block = { withAnswer: 'A: **{{answer}}**', withoutAnswer: 'nix' };
  assert.equal(revealHtml(block, 'a**b<i>'), '<p>A: <strong>a**b&lt;i&gt;</strong></p>');
  assert.equal(revealHtml(block, null), '<p>nix</p>');
});

const door = block => ({ title: 'x', blocks: [block] });
const errorsFor = block => validateDoor(door(block));

test('reveal requires missionId', () => {
  const errors = errorsFor({ type: 'reveal', withAnswer: 'a {{answer}}', withoutAnswer: 'b' });
  assert.ok(errors.some(e => e.includes("'missionId'")));
});

test('mission with choice input requires options', () => {
  const errors = errorsFor({ type: 'mission', id: 'm03', prompt: 'p', input: 'choice' });
  assert.ok(errors.some(e => e.includes("'options'")));
});

test('mission input must be text or choice', () => {
  const errors = errorsFor({ type: 'mission', id: 'm03', prompt: 'p', input: 'drawing' });
  assert.ok(errors.some(e => e.includes("'input'")));
});

test('valid ruhige blocks pass', () => {
  const ok = validateDoor({
    title: 'x',
    blocks: [
      { type: 'breathing', rounds: 4, inhale: 4, hold: 4, exhale: 6 },
      { type: 'steps', items: [{ text: 'Schultern locker', seconds: 20 }, { text: 'Weiter' }] },
      { type: 'mission', id: 'm03', prompt: 'p', input: 'text' },
      { type: 'mission', id: 'm08', prompt: 'p', input: 'choice', options: ['a', 'b'] },
      { type: 'reveal', missionId: 'm03', withAnswer: '{{answer}}', withoutAnswer: 'nix' },
    ],
  });
  assert.deepEqual(ok, []);
});

test('breathing needs positive numbers', () => {
  const errors = errorsFor({ type: 'breathing', rounds: 0, inhale: 4, hold: 'vier', exhale: 6 });
  assert.ok(errors.some(e => e.includes("'rounds'")));
  assert.ok(errors.some(e => e.includes("'hold'")));
});

test('revealText inserts the answer or falls back', () => {
  const block = { withAnswer: 'Du hast {{answer}} gesagt.', withoutAnswer: 'Erzähl es ihm!' };
  assert.equal(revealText(block, 'Hallo'), 'Du hast Hallo gesagt.');
  assert.equal(revealText(block, null), 'Erzähl es ihm!');
  assert.equal(revealText(block, '   '), 'Erzähl es ihm!');
});
