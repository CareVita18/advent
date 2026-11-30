import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateDoor, BLOCK_TYPES } from '../tools/schema.js';

test('unknown block type is reported by path without echoing the value', () => {
  const errors = validateDoor({ title: 'x', blocks: [{ type: 'kards' }] });
  assert.ok(errors.some(e => e.includes('blocks[0]')));
  assert.ok(errors.every(e => !e.includes('kards')));
});

test('valid text door has no errors', () => {
  assert.deepEqual(validateDoor({ title: 'x', blocks: [{ type: 'text', body: 'hallo' }] }), []);
});

test('missing title and blocks are reported', () => {
  const errors = validateDoor({});
  assert.ok(errors.some(e => e.includes('title')));
  assert.ok(errors.some(e => e.includes('blocks')));
});

test('text block requires body', () => {
  const errors = validateDoor({ title: 'x', blocks: [{ type: 'text' }] });
  assert.ok(errors.some(e => e.includes('blocks[0]') && e.includes('body')));
});

test('text is a known block type', () => {
  assert.ok(BLOCK_TYPES.includes('text'));
});
