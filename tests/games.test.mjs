import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateDoor } from '../tools/schema.js';
import { nextPlayer, scoreAfter } from '../js/blocks/quiz.js';

const errorsFor = block => validateDoor({ title: 'x', blocks: [block] });

test('cards need a non-empty list of strings', () => {
  assert.ok(errorsFor({ type: 'cards', items: [] }).some(e => e.includes("'items'")));
  assert.ok(errorsFor({ type: 'cards', items: ['a', 3] }).some(e => e.includes("'items'")));
  assert.deepEqual(errorsFor({ type: 'cards', items: ['a', 'b'], timer: 60, shuffle: true }), []);
});

test('quiz questions need q and at least two options; correct must point into options', () => {
  assert.ok(errorsFor({ type: 'quiz', questions: [{ q: 'x', options: ['a'] }] }).some(e => e.includes("'questions'")));
  assert.ok(errorsFor({ type: 'quiz', questions: [{ q: 'x', options: ['a', 'b'], correct: 2 }] }).some(e => e.includes("'questions'")));
  assert.deepEqual(errorsFor({ type: 'quiz', players: ['Olivia', 'Sven'], questions: [{ q: 'x', options: ['a', 'b'], correct: 1 }] }), []);
});

test('riddles need q and a', () => {
  assert.ok(errorsFor({ type: 'riddles', items: [{ q: 'x' }] }).some(e => e.includes("'items'")));
  assert.deepEqual(errorsFor({ type: 'riddles', items: [{ q: '🎅🏠', a: 'Kevin' }] }), []);
});

test('letter needs to, body and from', () => {
  const errors = errorsFor({ type: 'letter', body: 'x' });
  assert.ok(errors.some(e => e.includes("'to'")));
  assert.ok(errors.some(e => e.includes("'from'")));
});

test('nextPlayer alternates', () => {
  assert.equal(nextPlayer(['Olivia', 'Sven'], 0), 'Olivia');
  assert.equal(nextPlayer(['Olivia', 'Sven'], 1), 'Sven');
  assert.equal(nextPlayer(['Olivia', 'Sven'], 2), 'Olivia');
});

test('scoreAfter counts correct answers per player', () => {
  const questions = [
    { q: '1', options: ['a', 'b'], correct: 0 },
    { q: '2', options: ['a', 'b'], correct: 1 },
    { q: '3', options: ['a', 'b'], correct: 1 },
    { q: '4', options: ['a', 'b'] },
  ];
  assert.deepEqual(scoreAfter([0, 1, 0, 1], questions, ['Olivia', 'Sven']), { Olivia: 1, Sven: 1 });
  assert.deepEqual(scoreAfter([0, 1, 1], questions), { alle: 3 });
});
