// Karten zum Durchtippen – „Wer von uns …“, „Würdest du eher …“, Pantomime. Optional mit Timer pro Karte.
import { h } from '../dom.js';
import { formatText } from '../format.js';
import { createWakeLock } from '../wakelock.js';

function shuffled(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function cards(block, ctx) {
  const items = block.shuffle ? shuffled(block.items) : block.items.slice();
  let index = 0;
  let timer = 0;
  let hidden = Boolean(block.timer);

  const counter = h('p', { class: 'cards-counter' });
  const face = h('div', { class: 'cards-face prose' });
  const clock = h('p', { class: 'cards-clock' });
  const main = h('button', { class: 'btn-ink', type: 'button' });

  const lock = createWakeLock();
  const stopTimer = () => { clearInterval(timer); timer = 0; lock.release(); };

  function render() {
    stopTimer();
    if (index >= items.length) {
      counter.textContent = '';
      face.innerHTML = formatText(block.doneText || 'Alle Karten gespielt! 🎉');
      clock.textContent = '';
      main.textContent = 'Nochmal von vorn';
      main.onclick = () => { index = 0; hidden = Boolean(block.timer); render(); };
      return;
    }
    counter.textContent = `Karte ${index + 1} von ${items.length}`;
    if (hidden) {
      face.innerHTML = formatText(block.coverText || 'Bereit? Nur wer dran ist, schaut hin! 👀');
      clock.textContent = block.timer ? `${block.timer} s` : '';
      main.textContent = block.timer ? 'Karte zeigen & Zeit starten' : 'Karte zeigen';
      main.onclick = () => { hidden = false; render(); if (block.timer) startTimer(); };
      return;
    }
    face.innerHTML = formatText(items[index]);
    clock.textContent = '';
    main.textContent = index === items.length - 1 ? 'Fertig' : (block.nextText || 'Nächste Karte');
    main.onclick = () => { index++; hidden = Boolean(block.timer); render(); };
  }

  function startTimer() {
    lock.acquire();
    const end = Date.now() + block.timer * 1000;
    const tick = () => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      clock.textContent = left > 0 ? `${left} s` : 'Zeit um! ⏰';
      clock.classList.toggle('done', left === 0);
      if (left === 0) {
        stopTimer();
        try { navigator.vibrate?.(300); } catch { /* egal */ }
      }
    };
    tick();
    timer = setInterval(tick, 250);
  }

  ctx.onClose?.(stopTimer);
  render();

  return h('section', { class: 'block block-cards' },
    block.title ? h('h3', { text: block.title }) : null,
    block.intro ? h('div', { class: 'prose', html: formatText(block.intro) }) : null,
    h('div', { class: 'cards-card' }, counter, face, clock),
    main);
}
