// Rätsel mit aufdeckbarer Lösung (z. B. Emoji-Rätsel).
import { h } from '../dom.js';
import { formatText } from '../format.js';

export function riddles(block) {
  const list = block.items.map((item, i) => {
    const answer = h('div', { class: 'riddle-a prose', hidden: true, html: formatText(item.a) });
    const button = h('button', {
      class: 'riddle-btn', type: 'button', text: 'Auflösen',
      onclick: () => { answer.hidden = false; button.hidden = true; },
    });
    return h('li', { class: 'riddle' },
      h('span', { class: 'riddle-n', text: String(i + 1) }),
      h('div', { class: 'riddle-body' }, h('div', { class: 'riddle-q prose', html: formatText(item.q) }), button, answer));
  });
  return h('section', { class: 'block block-riddles' },
    block.title ? h('h3', { text: block.title }) : null,
    block.intro ? h('div', { class: 'prose', html: formatText(block.intro) }) : null,
    h('ol', { class: 'riddle-list' }, list));
}
