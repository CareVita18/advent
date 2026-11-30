import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderCheck } from '../tools/render-check.mjs';

const door = (...blocks) => ({ title: 't', blocks });

test('a clean door renders without findings', () => {
  assert.deepEqual(renderCheck(door({ type: 'text', body: 'Hallo **du**' })), []);
});

test('"undefined" in the rendered text is flagged by block index', () => {
  const errors = renderCheck(door({ type: 'text', body: 'ok' }, { type: 'text' }));
  assert.ok(errors.some(e => e.startsWith('blocks[1]') && e.includes('undefined')), errors.join(' | '));
});

test('a block that throws while rendering is flagged', () => {
  const errors = renderCheck(door({ type: 'cards', items: null }));
  assert.ok(errors.some(e => e.startsWith('blocks[0]')), errors.join(' | '));
});

test('literal ** left in the rendered text is flagged', () => {
  const errors = renderCheck(door({ type: 'text', body: '**halb fett' }));
  assert.ok(errors.some(e => e.startsWith('blocks[0]') && e.includes('**')), errors.join(' | '));
});

test('findings never contain door text', () => {
  const errors = renderCheck(door({ type: 'text', body: '**Geheimnis' }));
  assert.ok(errors.every(e => !e.includes('Geheimnis')));
});
