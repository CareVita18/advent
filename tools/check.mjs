// node tools/check.mjs [--all]
// Entschlüsselt jedes Türchen, prüft Aufbau, Anzeige und Missionen über alle Türchen – ohne Inhalt auszugeben.
// --all: fehlende Türchen zählen als Fehler.
import { decryptJson } from '../js/crypto.js';
import { validateDoor, crossCheck } from './schema.js';
import { renderCheck } from './render-check.mjs';
import { openBundle } from './lib.mjs';

const all = process.argv.includes('--all');
const { key, bundle } = await openBundle();
const doors = {};
let bad = 0;

for (let day = 1; day <= 24; day++) {
  const box = bundle.doors[String(day)];
  if (!box) {
    console.log(`Tür ${day}: fehlt`);
    if (all) bad++;
    continue;
  }
  const door = await decryptJson(key, box);
  if (door === null) {
    console.log(`Tür ${day}: FEHLER: nicht entschlüsselbar`);
    bad++;
    continue;
  }
  doors[day] = door;
  const errors = validateDoor(door);
  const shown = errors.length ? [] : renderCheck(door);
  if (errors.length || shown.length) {
    console.log(`Tür ${day}: FEHLER: ${[...errors, ...shown].join('; ')}`);
    bad++;
  } else {
    console.log(`Tür ${day}: ok`);
  }
}

if (bundle.photo) {
  const photo = await decryptJson(key, bundle.photo);
  if (typeof photo === 'string' && photo.startsWith('data:image/jpeg;base64,')) console.log('Foto: ok');
  else {
    console.log('Foto: FEHLER: nicht entschlüsselbar');
    bad++;
  }
}

for (const e of crossCheck(doors)) {
  console.log(`FEHLER: ${e}`);
  bad++;
}
process.exit(bad ? 1 : 0);
