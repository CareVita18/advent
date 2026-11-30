// Geführtes Atmen mit ruhiger Kreis-Animation. Zeitstempel-basiert, genau eine Schleife.
import { h } from '../dom.js';
import { formatText } from '../format.js';
import { createWakeLock } from '../wakelock.js';

const SMALL = 0.55;

export function breathing(block, ctx) {
  const { rounds, inhale, hold, exhale } = block;
  const cycle = inhale + hold + exhale;
  const circle = h('div', { class: 'breath-circle' });
  const phase = h('p', { class: 'breath-phase', text: 'Bereit?' });
  const count = h('p', { class: 'breath-count', text: `${rounds} Atemzüge · ca. ${Math.round((rounds * cycle) / 60) || 1} Min.` });
  const button = h('button', { class: 'btn-ink', type: 'button', text: 'Los geht’s' });
  let frame = 0;
  let token = 0;
  const lock = createWakeLock();

  const setScale = s => { circle.style.transform = `scale(${s})`; };
  setScale(SMALL);

  function stop() {
    token++;
    cancelAnimationFrame(frame);
    lock.release();
  }

  function start() {
    stop();
    lock.acquire();
    const mine = token;
    const t0 = performance.now();
    button.textContent = 'Abbrechen';
    button.onclick = () => { stop(); reset(); };
    const tick = t => {
      if (mine !== token) return;
      const elapsed = (t - t0) / 1000;
      const round = Math.floor(elapsed / cycle);
      if (round >= rounds) {
        lock.release();
        setScale(SMALL);
        phase.textContent = block.doneText || 'Schön gemacht ✨';
        count.textContent = '';
        button.textContent = 'Nochmal';
        button.onclick = start;
        return;
      }
      const inCycle = elapsed - round * cycle;
      let label, left, scale;
      if (inCycle < inhale) {
        label = 'Einatmen'; left = inhale - inCycle; scale = SMALL + (1 - SMALL) * (inCycle / inhale);
      } else if (inCycle < inhale + hold) {
        label = 'Halten'; left = inhale + hold - inCycle; scale = 1;
      } else {
        const p = (inCycle - inhale - hold) / exhale;
        label = 'Ausatmen'; left = cycle - inCycle; scale = 1 - (1 - SMALL) * p;
      }
      setScale(scale);
      phase.textContent = label;
      count.textContent = `${Math.ceil(left)} · Atemzug ${round + 1} von ${rounds}`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }

  function reset() {
    setScale(SMALL);
    phase.textContent = 'Bereit?';
    count.textContent = `${rounds} Atemzüge`;
    button.textContent = 'Los geht’s';
    button.onclick = start;
  }

  button.onclick = start;
  ctx.onClose?.(stop);

  return h('section', { class: 'block block-breathing' },
    block.title ? h('h3', { text: block.title }) : null,
    block.intro ? h('div', { class: 'prose', html: formatText(block.intro) }) : null,
    h('div', { class: 'breath-stage' }, circle, h('div', { class: 'breath-text' }, phase, count)),
    button);
}
