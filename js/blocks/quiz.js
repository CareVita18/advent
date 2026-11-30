// Quiz auf einem Handy: optional abwechselnd für zwei Spieler mit Punktestand.
import { h } from '../dom.js';
import { formatText } from '../format.js';

export function nextPlayer(players, index) {
  return players[index % players.length];
}

export function scoreAfter(answers, questions, players) {
  const score = {};
  if (players) for (const p of players) score[p] = 0;
  else score.alle = 0;
  answers.forEach((answer, i) => {
    const q = questions[i];
    if (!q || q.correct === undefined || answer !== q.correct) return;
    score[players ? nextPlayer(players, i) : 'alle']++;
  });
  return score;
}

export function quiz(block) {
  const { questions, players } = block;
  const answers = [];
  const stage = h('div', { class: 'quiz-stage' });
  const hasCorrect = questions.some(q => q.correct !== undefined);
  // replaceChildren() schreibt null als Text "null" – optionale Teile vorher aussortieren.
  const show = (...parts) => stage.replaceChildren(...parts.filter(p => p !== null && p !== undefined && p !== false));

  function showQuestion(i) {
    if (i >= questions.length) return showResult();
    const q = questions[i];
    const who = players ? h('p', { class: 'quiz-who', text: `${nextPlayer(players, i)} ist dran` }) : null;
    const note = h('div', { class: 'prose quiz-note' });
    const next = h('button', {
      class: 'btn-ink', type: 'button', hidden: true,
      text: i === questions.length - 1 ? 'Auswertung' : 'Nächste Frage',
      onclick: () => showQuestion(i + 1),
    });
    const options = q.options.map((opt, k) => h('button', {
      class: 'choice', type: 'button', text: opt,
      onclick: () => {
        if (answers[i] !== undefined) return;
        answers[i] = k;
        options.forEach((b, j) => {
          b.disabled = true;
          if (q.correct !== undefined && j === q.correct) b.classList.add('right');
          if (j === k) b.classList.add(q.correct === undefined || j === q.correct ? 'chosen' : 'wrong');
        });
        if (q.note) note.innerHTML = formatText(q.note);
        next.hidden = false;
      },
    }));
    show(
      h('p', { class: 'quiz-counter', text: `Frage ${i + 1} von ${questions.length}` }),
      who,
      h('div', { class: 'prose quiz-q', html: formatText(q.q) }),
      h('div', { class: 'choices' }, options),
      note,
      next);
  }

  function showResult() {
    const score = scoreAfter(answers, questions, players);
    let line;
    if (!hasCorrect) line = block.resultText ? null : 'Fertig! 🎉';
    else if (players) line = players.map(p => `${p}: ${score[p]}`).join('  ·  ');
    else line = `${score.alle} von ${questions.filter(q => q.correct !== undefined).length} richtig`;
    show(
      line ? h('p', { class: 'quiz-result', text: line }) : null,
      block.resultText ? h('div', { class: 'prose', html: formatText(block.resultText) }) : null,
      h('button', { class: 'btn-secondary', type: 'button', text: 'Nochmal spielen', onclick: () => { answers.length = 0; showQuestion(0); } }));
  }

  showQuestion(0);
  return h('section', { class: 'block block-quiz' },
    block.title ? h('h3', { text: block.title }) : null,
    block.intro ? h('div', { class: 'prose', html: formatText(block.intro) }) : null,
    stage);
}
