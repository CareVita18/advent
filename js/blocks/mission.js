// Geheime Mission: Olivia trägt etwas ein, das am nächsten gemeinsamen Türchen aufgelöst wird.
import { h } from '../dom.js';
import { formatText } from '../format.js';

export function mission(block, ctx) {
  const key = `advent.mission.${block.id}`;
  const saved = ctx.store.get(key, null);
  let value = saved ? saved.value : '';

  const status = h('p', { class: 'mission-status', role: 'status' });
  const showSaved = () => {
    status.textContent = block.savedText || 'Gespeichert ✓ – bleibt unter uns. Vorerst.';
  };

  let field;
  if (block.input === 'choice') {
    const buttons = block.options.map(opt => h('button', {
      class: `choice${opt === value ? ' chosen' : ''}`, type: 'button', text: opt,
      onclick: () => {
        value = opt;
        for (const b of buttons) b.classList.toggle('chosen', b === buttonFor(opt));
        save();
      },
    }));
    const buttonFor = opt => buttons[block.options.indexOf(opt)];
    field = h('div', { class: 'choices' }, buttons);
  } else {
    // Speichert auch beim Tippen und beim Verlassen des Felds – falls sie das Türchen ohne „Speichern“ schließt.
    const autosave = () => {
      const v = area.value.trim();
      if (v && v !== value) {
        value = v;
        save();
      }
    };
    const area = h('textarea', { rows: '3', placeholder: block.placeholder || 'Hier eintragen …', oninput: autosave, onblur: autosave });
    area.value = value;
    field = h('div', {}, area, h('button', {
      class: 'btn-ink', type: 'button', text: 'Speichern',
      onclick: () => {
        value = area.value.trim();
        if (value) save();
      },
    }));
  }

  function save() {
    ctx.store.set(key, { value, at: Date.now() });
    showSaved();
  }

  if (saved) showSaved();

  return h('section', { class: 'block block-mission' },
    h('p', { class: 'block-kicker', text: block.title || 'Geheime Mission 🤫' }),
    h('div', { class: 'prose', html: formatText(block.prompt) }),
    field,
    status);
}
