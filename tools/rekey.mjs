// node tools/rekey.mjs
// Liest das alte Wort aus private/zauberwort.txt und das neue aus private/zauberwort-neu.txt,
// verschlüsselt alle Türchen neu und ersetzt danach zauberwort.txt durch das neue Wort. Gibt keinen Inhalt aus.
import { readFileSync, writeFileSync, existsSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, BUNDLE_PATH, fail, readPass, saveBundle } from './lib.mjs';
import { rekeyBundle } from './rekey-lib.mjs';

const NEW_PATH = join(ROOT, 'private', 'zauberwort-neu.txt');
const PASS_PATH = join(ROOT, 'private', 'zauberwort.txt');
if (!existsSync(NEW_PATH)) fail('private/zauberwort-neu.txt fehlt.');

const bundle = JSON.parse(readFileSync(BUNDLE_PATH, 'utf8'));
try {
  const fresh = await rekeyBundle(bundle, readPass(), readFileSync(NEW_PATH, 'utf8'));
  saveBundle(fresh);
  writeFileSync(join(ROOT, 'private', 'zauberwort-alt.txt'), readPass());
  renameSync(NEW_PATH, PASS_PATH);
  console.log(`${Object.keys(fresh.doors).length} Türchen neu verschlüsselt.`);
} catch (err) {
  fail(err.message);
}
