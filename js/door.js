// Baut ein Türchen aus seinen Blöcken. Unbekannte oder kaputte Blöcke werden übersprungen.
import { h } from './dom.js';
import { renderers } from './blocks/index.js';

export function renderDoor(door, ctx) {
  const root = h('article', { class: 'door-content' });
  if (door && door.title) root.append(h('h2', { text: door.title }));
  for (const block of (door && door.blocks) || []) {
    const render = block && renderers[block.type];
    if (!render) {
      console.warn('Unbekannter Block übersprungen');
      continue;
    }
    try {
      root.append(render(block, ctx));
    } catch (err) {
      console.warn('Block konnte nicht angezeigt werden', err);
    }
  }
  return root;
}
