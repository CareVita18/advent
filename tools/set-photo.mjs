// node tools/set-photo.mjs <foto.jpg>
// Verschlüsselt ein (vorbereitetes) JPEG mit dem Zauberwort und legt es in data/doors.json ab.
import { readFileSync } from 'node:fs';
import { encryptJson } from '../js/crypto.js';
import { fail, openBundle, saveBundle } from './lib.mjs';

const file = process.argv[2];
if (!file) fail('Aufruf: node tools/set-photo.mjs <foto.jpg>');
const bytes = readFileSync(file);
if (bytes[0] !== 0xff || bytes[1] !== 0xd8) fail('Das ist kein JPEG.');

const { key, bundle } = await openBundle();
bundle.photo = await encryptJson(key, `data:image/jpeg;base64,${bytes.toString('base64')}`);
saveBundle(bundle);
console.log(`Foto verschlüsselt (${Math.round(bytes.length / 1024)} KB).`);
