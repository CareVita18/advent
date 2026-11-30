import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deriveKey, encryptJson, decryptJson, unlockBundle, normalizePass, newSalt } from '../js/crypto.js';
import { rekeyBundle } from '../tools/rekey-lib.mjs';

async function makeBundle(pass, doors) {
  const salt = newSalt();
  const key = await deriveKey(normalizePass(pass), salt);
  const out = { v: 1, salt, verify: await encryptJson(key, 'ok'), doors: {} };
  for (const [day, door] of Object.entries(doors)) out.doors[day] = await encryptJson(key, door);
  return out;
}

test('rekeyBundle re-encrypts every door under the new word with a fresh salt', async () => {
  const old = await makeBundle('altes Wort', { 1: { title: 'a', blocks: [] }, 7: { title: 'b', blocks: [] } });
  const fresh = await rekeyBundle(old, 'altes Wort', 'Neues Wort');
  assert.notEqual(fresh.salt, old.salt);
  assert.deepEqual(Object.keys(fresh.doors).sort(), ['1', '7']);
  assert.equal(await unlockBundle('altes Wort', fresh), null);
  const key = await unlockBundle(' neues wort ', fresh);
  assert.ok(key);
  assert.deepEqual(await decryptJson(key, fresh.doors['7']), { title: 'b', blocks: [] });
});

test('rekeyBundle also re-encrypts the photo', async () => {
  const old = await makeBundle('alt', { 1: { title: 'a', blocks: [] } });
  const oldKey = await unlockBundle('alt', old);
  old.photo = await encryptJson(oldKey, 'data:image/jpeg;base64,AAAA');
  const fresh = await rekeyBundle(old, 'alt', 'neu');
  const key = await unlockBundle('neu', fresh);
  assert.equal(await decryptJson(key, fresh.photo), 'data:image/jpeg;base64,AAAA');
});

test('rekeyBundle refuses a wrong old word', async () => {
  const old = await makeBundle('richtig', { 1: { title: 'a', blocks: [] } });
  await assert.rejects(() => rekeyBundle(old, 'falsch', 'neu'));
});
