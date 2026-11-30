// Brief im Umschlag: Antippen öffnet ihn, die Absätze erscheinen nacheinander.
import { h } from '../dom.js';
import { formatText } from '../format.js';

export function letter(block) {
  const paragraphs = String(block.body).split(/\n\s*\n/).map((p, i) =>
    h('div', { class: 'letter-p prose', style: `animation-delay:${0.6 + i * 1.4}s`, html: formatText(p) }));
  const sheet = h('div', { class: 'letter-sheet', hidden: true },
    h('p', { class: 'letter-to', text: block.to }),
    paragraphs,
    h('p', { class: 'letter-from', style: `animation-delay:${0.6 + paragraphs.length * 1.4}s`, text: block.from }));
  const envelope = h('button', {
    class: 'letter-envelope', type: 'button', 'aria-label': 'Brief öffnen',
    onclick: () => { envelope.hidden = true; sheet.hidden = false; },
  }, h('span', { class: 'letter-seal', text: '❤' }), h('span', { class: 'letter-hint', text: block.title || 'Ein Brief für dich – antippen' }));
  return h('section', { class: 'block block-letter' }, envelope, sheet);
}
