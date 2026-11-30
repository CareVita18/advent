// Sicherer Mini-Formatierer: escaped HTML, **fett**, Absätze und Zeilenumbrüche.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ESC[c]);
}

export function formatText(s) {
  return String(s)
    .split(/\n\s*\n/)
    .map(p => escapeHtml(p.trim())
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>'))
    .map(p => `<p>${p}</p>`)
    .join('');
}
