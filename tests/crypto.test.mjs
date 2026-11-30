import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizePass, deriveKey, encryptJson, decryptJson, unlockBundle, newSalt } from '../js/crypto.js';

test('encrypt/decrypt roundtrip', async () => {
  const key = await deriveKey('geheim', newSalt());
  const box = await encryptJson(key, { a: 1 });
  assert.deepEqual(await decryptJson(key, box), { a: 1 });
});

test('wrong key decrypts to null', async () => {
  const salt = newSalt();
  const box = await encryptJson(await deriveKey('richtig', salt), { a: 1 });
  assert.equal(await decryptJson(await deriveKey('falsch', salt), box), null);
});

test('pass normalization ignores case and whitespace', () => {
  assert.equal(normalizePass(' Tannen Baum '), normalizePass('tannenbaum'));
  assert.equal(normalizePass('TANNENBAUM\n'), 'tannenbaum');
});

test('unlockBundle returns a key for the right word and null for a wrong one', async () => {
  const salt = newSalt();
  const key = await deriveKey(normalizePass('Testwort'), salt);
  const bundle = { v: 1, salt, verify: await encryptJson(key, 'ok'), doors: {} };
  assert.ok(await unlockBundle(' testWort ', bundle));
  assert.equal(await unlockBundle('anders', bundle), null);
});
