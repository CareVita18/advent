import { h } from '../dom.js';
import { formatText } from '../format.js';

export function text(block) {
  return h('section', { class: 'block block-text' },
    block.title ? h('h3', { text: block.title }) : null,
    h('div', { class: 'prose', html: formatText(block.body) }));
}
