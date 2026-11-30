// node tools/encrypt.mjs <tag> <klartext.json>
// Prüft das Türchen, verschlüsselt es und legt es in data/doors.json ab. Gibt keinen Inhalt aus.
import { encryptJson } from '../js/crypto.js';
import { validateDoor } from './schema.js';
import { fail, parseDay, readJsonQuiet, openBundle, saveBundle } from './lib.mjs';

const [dayArg, file] = process.argv.slice(2);
if (!dayArg || !file) fail('Aufruf: node tools/encrypt.mjs <tag> <klartext.json>');
const day = parseDay(dayArg);
const door = readJsonQuiet(file);

const errors = validateDoor(door);
if (errors.length) fail(`Tür ${day} nicht verschlüsselt:\n- ${errors.join('\n- ')}`);

const { key, bundle } = await openBundle({ create: true });
bundle.doors[String(day)] = await encryptJson(key, door);
saveBundle(bundle);
console.log(`Tür ${day} verschlüsselt.`);
