import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findAll } from '../tools/dom-stub.mjs';

const { steps } = await import('../js/blocks/steps.js');

test('the steps card is not empty before starting', () => {
  const el = steps({ items: [{ text: 'Schultern locker', seconds: 20 }, { text: 'Atmen' }] }, {});
  const card = findAll(el, n => n.className === 'steps-card')[0];
  assert.ok(card.textContent.trim().length > 0, 'Karte ist leer');
  assert.ok(card.textContent.includes('2 Schritte'), card.textContent);
});
