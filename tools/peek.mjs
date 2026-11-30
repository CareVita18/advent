// node tools/peek.mjs <tag>
// Gibt den Klartext eines Türchens aus. NUR für den verdeckten Inhalts-Helfer
// oder für Olivias Allein-Türchen – nie für gemeinsame Türchen in Svens Chat.
import { decryptJson } from '../js/crypto.js';
import { fail, parseDay, openBundle } from './lib.mjs';

const day = parseDay(process.argv[2]);
const { key, bundle } = await openBundle();
const box = bundle.doors[String(day)];
if (!box) fail(`Tür ${day} fehlt.`);
console.log(JSON.stringify(await decryptJson(key, box), null, 2));
