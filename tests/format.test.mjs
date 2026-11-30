import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatText } from '../js/format.js';

test('escapes HTML', () => {
  assert.ok(formatText('<b>').includes('&lt;b&gt;'));
  assert.ok(!formatText('<script>').includes('<script>'));
});

test('renders **bold**', () => {
  assert.ok(formatText('**hi**').includes('<strong>hi</strong>'));
});

test('blank line starts a new paragraph, single newline is a break', () => {
  assert.equal(formatText('a\n\nb'), '<p>a</p><p>b</p>');
  assert.equal(formatText('a\nb'), '<p>a<br>b</p>');
});
