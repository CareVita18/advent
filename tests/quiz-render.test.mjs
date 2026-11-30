import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findAll } from '../tools/dom-stub.mjs';

const { quiz } = await import('../js/blocks/quiz.js');

const buttons = el => findAll(el, n => n.tagName === 'BUTTON');

test('quiz without players shows no "null" under the question number', () => {
  const el = quiz({ questions: [{ q: 'Frage?', options: ['a', 'b'], correct: 0 }] });
  assert.ok(!el.textContent.includes('null'), el.textContent);
});

test('quiz result without resultText shows no "null"', () => {
  const el = quiz({ questions: [{ q: 'Frage?', options: ['a', 'b'], correct: 0 }] });
  buttons(el).find(b => b.textContent === 'a').click();
  buttons(el).find(b => b.textContent === 'Auswertung').click();
  assert.ok(el.textContent.includes('1 von 1 richtig'), el.textContent);
  assert.ok(!el.textContent.includes('null'), el.textContent);
});

test('quiz without correct answers formats its resultText', () => {
  const el = quiz({ resultText: '**Super** gemacht', questions: [{ q: 'Frage?', options: ['a', 'b'] }] });
  buttons(el).find(b => b.textContent === 'a').click();
  buttons(el).find(b => b.textContent === 'Auswertung').click();
  assert.ok(el.textContent.includes('Super gemacht'), el.textContent);
  assert.ok(!el.textContent.includes('**'), el.textContent);
});

test('quiz with players still names who is up', () => {
  const el = quiz({ players: ['Olivia', 'Sven'], questions: [{ q: 'Frage?', options: ['a', 'b'] }] });
  assert.ok(el.textContent.includes('Olivia ist dran'));
});
