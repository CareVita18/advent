// Verschlüsselt ein komplettes Bündel mit einem neuen Zauberwort neu – alles im Speicher, ohne Ausgabe.
import { unlockBundle, decryptJson, deriveKey, encryptJson, normalizePass, newSalt } from '../js/crypto.js';

export async function rekeyBundle(bundle, oldPass, newPass) {
  const oldKey = await unlockBundle(oldPass, bundle);
  if (!oldKey) throw new Error('Altes Zauberwort passt nicht.');
  const salt = newSalt();
  const newKey = await deriveKey(normalizePass(newPass), salt);
  const out = { v: 1, salt, verify: await encryptJson(newKey, 'ok'), doors: {} };
  for (const [day, box] of Object.entries(bundle.doors)) {
    const door = await decryptJson(oldKey, box);
    if (door === null) throw new Error(`Tür ${day} nicht entschlüsselbar.`);
    out.doors[day] = await encryptJson(newKey, door);
  }
  if (bundle.photo) {
    const photo = await decryptJson(oldKey, bundle.photo);
    if (photo === null) throw new Error('Foto nicht entschlüsselbar.');
    out.photo = await encryptJson(newKey, photo);
  }
  return out;
}
