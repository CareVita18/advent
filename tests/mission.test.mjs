import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findAll } from '../tools/dom-stub.mjs';
import { createStore } from '../js/storage.js';

const { mission } = await import('../js/blocks/mission.js');

test('a typed text answer is saved without pressing Speichern', () => {
  const store = createStore(() => null);
  const el = mission({ id: 'm03', prompt: 'p', input: 'text' }, { store });
  const area = findAll(el, n => n.tagName === 'TEXTAREA')[0];
  area.value = 'Hallo';
  area.listeners.input();
  assert.equal(store.get('advent.mission.m03', null)?.value, 'Hallo');
});

test('leaving the field also saves', () => {
  const store = createStore(() => null);
  const el = mission({ id: 'm17', prompt: 'p', input: 'text' }, { store });
  const area = findAll(el, n => n.tagName === 'TEXTAREA')[0];
  area.value = 'Drei Worte hier';
  area.listeners.blur();
  assert.equal(store.get('advent.mission.m17', null)?.value, 'Drei Worte hier');
});
