// Prüft den Aufbau eines Türchens. Fehlertexte nennen nur Pfad und Feldname, nie Inhalt.

const isNum = (v, min) => typeof v === 'number' && Number.isFinite(v) && v >= min;
const numbers = (min, ...fields) => b =>
  fields.filter(f => !isNum(b[f], min)).map(f => `Feld '${f}' muss eine Zahl ≥ ${min} sein`);

const SPECS = {
  text: { required: ['body'] },
  breathing: {
    required: ['rounds', 'inhale', 'hold', 'exhale'],
    check: b => [...numbers(1, 'rounds', 'inhale', 'exhale')(b), ...numbers(0, 'hold')(b)],
  },
  steps: {
    required: ['items'],
    check: b => (Array.isArray(b.items) && b.items.every(i => i && typeof i.text === 'string' && i.text)
      ? [] : ["Feld 'items' braucht Einträge mit 'text'"]),
  },
  mission: {
    required: ['id', 'prompt', 'input'],
    check: b => [
      ...(['text', 'choice'].includes(b.input) ? [] : ["Feld 'input' muss 'text' oder 'choice' sein"]),
      ...(b.input === 'choice' && !(Array.isArray(b.options) && b.options.length >= 2)
        ? ["Feld 'options' fehlt (mindestens 2)"] : []),
    ],
  },
  reveal: { required: ['missionId', 'withAnswer', 'withoutAnswer'] },
  cards: {
    required: ['items'],
    check: b => [
      ...(Array.isArray(b.items) && b.items.every(isText) ? [] : ["Feld 'items' braucht Texte"]),
      ...(b.timer === undefined || isNum(b.timer, 1) ? [] : ["Feld 'timer' muss eine Zahl ≥ 1 sein"]),
    ],
  },
  quiz: {
    required: ['questions'],
    check: b => [
      ...(Array.isArray(b.questions) && b.questions.every(validQuestion) ? []
        : ["Feld 'questions' braucht Fragen mit 'q', mind. 2 'options' und gültigem 'correct'"]),
      ...(b.players === undefined || (Array.isArray(b.players) && b.players.length >= 2 && b.players.every(isText))
        ? [] : ["Feld 'players' braucht mindestens 2 Namen"]),
    ],
  },
  riddles: {
    required: ['items'],
    check: b => (Array.isArray(b.items) && b.items.every(i => i && isText(i.q) && isText(i.a))
      ? [] : ["Feld 'items' braucht Einträge mit 'q' und 'a'"]),
  },
  letter: { required: ['to', 'body', 'from'] },
};

function isText(v) {
  return typeof v === 'string' && v.trim() !== '';
}

function validQuestion(x) {
  return x && isText(x.q) && Array.isArray(x.options) && x.options.length >= 2 && x.options.every(isText)
    && (x.correct === undefined || (Number.isInteger(x.correct) && x.correct >= 0 && x.correct < x.options.length));
}

export const BLOCK_TYPES = Object.keys(SPECS);

const missing = v => v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);

// Prüft Missionen und Auflösungen über alle Türchen hinweg. doors: { [tag]: door }
export function crossCheck(doors) {
  const errors = [];
  const missionDay = new Map();
  const days = Object.keys(doors).map(Number).sort((a, b) => a - b);
  for (const day of days) {
    (doors[day]?.blocks || []).forEach((b, i) => {
      if (b?.type !== 'mission') return;
      if (missionDay.has(b.id)) errors.push(`Tür ${day}: blocks[${i}]: Missions-ID doppelt (schon in Tür ${missionDay.get(b.id)})`);
      else missionDay.set(b.id, day);
    });
  }
  for (const day of days) {
    (doors[day]?.blocks || []).forEach((b, i) => {
      if (b?.type !== 'reveal') return;
      const from = missionDay.get(b.missionId);
      if (from === undefined) errors.push(`Tür ${day}: blocks[${i}]: 'missionId' passt zu keiner Mission`);
      else if (from >= day) errors.push(`Tür ${day}: blocks[${i}]: Auflösung kommt vor der Mission (Tür ${from})`);
      if (typeof b.withAnswer !== 'string' || !b.withAnswer.includes('{{answer}}')) {
        errors.push(`Tür ${day}: blocks[${i}]: 'withAnswer' ohne {{answer}}`);
      }
    });
  }
  return errors;
}

export function validateDoor(door) {
  const errors = [];
  if (!door || typeof door !== 'object') return ['Tür: kein Objekt'];
  if (typeof door.title !== 'string' || !door.title) errors.push("Feld 'title' fehlt");
  if (!Array.isArray(door.blocks) || door.blocks.length === 0) {
    errors.push("Feld 'blocks' fehlt oder ist leer");
    return errors;
  }
  door.blocks.forEach((block, i) => {
    const at = `blocks[${i}]`;
    const spec = block && SPECS[block.type];
    if (!spec) {
      errors.push(`${at}: unbekannter Typ`);
      return;
    }
    for (const field of spec.required) {
      if (missing(block[field])) errors.push(`${at}: Feld '${field}' fehlt`);
    }
    if (spec.check) errors.push(...spec.check(block).map(e => `${at}: ${e}`));
  });
  return errors;
}
