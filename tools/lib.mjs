// Gemeinsame Helfer für die Werkzeuge: Pfade, Zauberwort, Bündel laden/speichern.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizePass, deriveKey, encryptJson, unlockBundle, newSalt } from '../js/crypto.js';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const BUNDLE_PATH = join(ROOT, 'data', 'doors.json');
const PASS_PATH = join(ROOT, 'private', 'zauberwort.txt');

export function fail(msg) {
  console.error(msg);
  process.exit(1);
}

export function readPass() {
  if (!existsSync(PASS_PATH)) fail('private/zauberwort.txt fehlt.');
  return readFileSync(PASS_PATH, 'utf8');
}

export function parseDay(arg) {
  const day = Number(arg);
  if (!Number.isInteger(day) || day < 1 || day > 24) fail('Tag muss eine Zahl von 1 bis 24 sein.');
  return day;
}

export function readJsonQuiet(path) {
  // Bewusst ohne Original-Fehlermeldung: die würde Inhalt zitieren.
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    fail('Datei fehlt oder ist kein gültiges JSON.');
  }
}

export async function openBundle({ create = false } = {}) {
  const pass = readPass();
  if (!existsSync(BUNDLE_PATH)) {
    if (!create) fail('data/doors.json fehlt.');
    const salt = newSalt();
    const key = await deriveKey(normalizePass(pass), salt);
    return { key, bundle: { v: 1, salt, verify: await encryptJson(key, 'ok'), doors: {} } };
  }
  const bundle = JSON.parse(readFileSync(BUNDLE_PATH, 'utf8'));
  const key = await unlockBundle(pass, bundle);
  if (!key) fail('Zauberwort passt nicht zu data/doors.json.');
  return { key, bundle };
}

export function saveBundle(bundle) {
  mkdirSync(dirname(BUNDLE_PATH), { recursive: true });
  writeFileSync(BUNDLE_PATH, JSON.stringify(bundle, null, 1) + '\n');
}
