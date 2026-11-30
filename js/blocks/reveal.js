// Auflösung einer Mission vom Vortag. Ohne gespeicherte Antwort gibt's den Ersatztext.
import { h } from '../dom.js';
import { formatText, escapeHtml } from '../format.js';

const TOKEN = '\u0000ANSWER\u0000';

const clean = answer => (typeof answer === 'string' ? answer.trim() : '');

export function revealText(block, answer) {
  const a = clean(answer);
  return a ? block.withAnswer.split('{{answer}}').join(a) : block.withoutAnswer;
}

// Die Antwort wird erst nach dem Formatieren eingesetzt, damit ** oder < darin nichts verändern.
export function revealHtml(block, answer) {
  const a = clean(answer);
  if (!a) return formatText(block.withoutAnswer);
  return formatText(block.withAnswer.split('{{answer}}').join(TOKEN))
    .split(TOKEN).join(escapeHtml(a).replace(/\n/g, '<br>'));
}

export function reveal(block, ctx) {
  const saved = ctx.store.get(`advent.mission.${block.missionId}`, null);
  return h('section', { class: 'block block-reveal' },
    h('p', { class: 'block-kicker', text: block.title || 'Auflösung 🔍' }),
    h('div', { class: 'prose', html: revealHtml(block, saved && saved.value) }));
}
