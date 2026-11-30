// Rendert jeden Block eines Türchens mit einem Mini-DOM und meldet Auffälligkeiten – nur mit Blocknummer, nie mit Inhalt.
import './dom-stub.mjs';
import { createStore } from '../js/storage.js';

const { renderers } = await import('../js/blocks/index.js');

const SUSPICIOUS = ['undefined', 'null', 'NaN', '[object Object]', '**', '{{'];

export function renderCheck(door) {
  const findings = [];
  const ctx = { day: 0, store: createStore(() => null), opener: 'Olivia', demo: false, onClose() {} };
  (door.blocks || []).forEach((block, i) => {
    const render = renderers[block?.type];
    if (!render) {
      findings.push(`blocks[${i}]: unbekannter Typ`);
      return;
    }
    let el;
    try {
      el = render(block, ctx);
    } catch {
      findings.push(`blocks[${i}]: Fehler beim Anzeigen`);
      return;
    }
    const shown = el.textContent;
    for (const s of SUSPICIOUS) {
      if (shown.includes(s)) findings.push(`blocks[${i}]: Anzeige enthält „${s}“`);
    }
  });
  return findings;
}
