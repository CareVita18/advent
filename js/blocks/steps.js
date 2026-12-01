// Geführte Folge von Schritten, optional mit Countdown pro Schritt.
import { h } from '../dom.js';
import { formatText } from '../format.js';
import { createWakeLock } from '../wakelock.js';

export function steps(block, ctx) {
  const items = block.items;
  let index = -1;
  let timer = 0;
  const lock = createWakeLock();

  const counter = h('p', { class: 'steps-counter' });
  const textEl = h('div', { class: 'prose steps-text' });
  const clock = h('p', { class: 'steps-clock' });
  const button = h('button', { class: 'btn-ink', type: 'button', text: block.startText || 'Starten' });

  function clear() {
    clearInterval(timer);
    timer = 0;
  }

  function showStep(i) {
    clear();
    index = i;
    if (i >= items.length) {
      lock.release();
      counter.textContent = '';
      textEl.innerHTML = formatText(block.doneText || 'Fertig. Bleib ruhig noch einen Moment so. ✨');
      clock.textContent = '';
      button.textContent = 'Nochmal von vorn';
      return;
    }
    const item = items[i];
    lock.acquire();
    counter.textContent = `Schritt ${i + 1} von ${items.length}`;
    textEl.innerHTML = formatText(item.text);
    button.textContent = i === items.length - 1 ? 'Fertig' : 'Weiter';
    clock.textContent = '';
    if (item.seconds) {
      const end = Date.now() + item.seconds * 1000;
      const tick = () => {
        const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
        clock.textContent = `${left} s`;
        if (left === 0) showStep(i + 1);
      };
      tick();
      timer = setInterval(tick, 250);
    }
  }

  // Startzustand: kein leerer Kasten, sondern ein kurzer Überblick.
  const total = items.reduce((sum, it) => sum + (it.seconds || 0), 0);
  counter.textContent = `${items.length} Schritte${total ? ` · ca. ${Math.max(1, Math.round(total / 60))} Min.` : ''}`;
  textEl.innerHTML = formatText(block.readyText || 'Bereit? Tipp unten auf den Knopf, dann geht’s los.');

  button.onclick = () => showStep(index >= items.length ? 0 : index + 1);
  ctx.onClose?.(() => { clear(); lock.release(); });

  return h('section', { class: 'block block-steps' },
    block.title ? h('h3', { text: block.title }) : null,
    block.intro ? h('div', { class: 'prose', html: formatText(block.intro) }) : null,
    h('div', { class: 'steps-card' }, counter, textEl, clock),
    button);
}
