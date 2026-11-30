import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crossCheck } from '../tools/schema.js';

const mission = id => ({ type: 'mission', id, prompt: 'p', input: 'text' });
const reveal = (missionId, withAnswer = 'A: {{answer}}') => ({ type: 'reveal', missionId, withAnswer, withoutAnswer: 'x' });
const door = (...blocks) => ({ title: 't', blocks });

test('a valid mission/reveal pair has no errors', () => {
  assert.deepEqual(crossCheck({ 3: door(mission('m03')), 4: door(reveal('m03')) }), []);
});

test('reveal pointing to an unknown mission is reported by door and block', () => {
  const errors = crossCheck({ 3: door(mission('m03')), 4: door({ type: 'text', body: 'x' }, reveal('m3')) });
  assert.ok(errors.some(e => e.startsWith('Tür 4') && e.includes('blocks[1]')), errors.join(' | '));
});

test('reveal before its mission is reported', () => {
  const errors = crossCheck({ 2: door(reveal('m03')), 3: door(mission('m03')) });
  assert.ok(errors.some(e => e.startsWith('Tür 2')), errors.join(' | '));
});

test('duplicate mission ids are reported', () => {
  const errors = crossCheck({ 3: door(mission('m03')), 8: door(mission('m03')) });
  assert.ok(errors.some(e => e.startsWith('Tür 8')), errors.join(' | '));
});

test('withAnswer without {{answer}} is reported', () => {
  const errors = crossCheck({ 3: door(mission('m03')), 4: door(reveal('m03', 'ohne Platzhalter')) });
  assert.ok(errors.some(e => e.startsWith('Tür 4') && e.includes('withAnswer')), errors.join(' | '));
});
