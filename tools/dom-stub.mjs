// Minimaler DOM-Ersatz für Node-Tests. Verhält sich wie der Browser an der Stelle, die zählt:
// append()/replaceChildren() machen aus null den Text "null".
class El {
  constructor(tag) {
    this.tagName = tag.toUpperCase();
    this.childNodes = [];
    this.attrs = {};
    this.listeners = {};
    this.className = '';
    this.hidden = false;
    this.disabled = false;
    this.value = '';
    this.style = {};
    const classes = new Set();
    this.classList = {
      add: c => classes.add(c), remove: c => classes.delete(c),
      toggle: (c, on) => ((on ?? !classes.has(c)) ? classes.add(c) : classes.delete(c)),
      contains: c => classes.has(c),
    };
  }
  append(...nodes) { for (const n of nodes) this.childNodes.push(n instanceof El ? n : String(n)); }
  replaceChildren(...nodes) { this.childNodes = []; this.append(...nodes); }
  setAttribute(k, v) { this.attrs[k] = v; if (k === 'hidden') this.hidden = true; }
  addEventListener(type, fn) { this.listeners[type] = fn; }
  click() { this.listeners.click?.(); this.onclick?.(); }
  set textContent(v) { this.childNodes = [String(v)]; }
  get textContent() { return this.childNodes.map(n => (n instanceof El ? n.textContent : n)).join(''); }
  set innerHTML(v) { this.childNodes = [String(v).replace(/<[^>]+>/g, '')]; }
  get innerHTML() { return this.textContent; }
}

globalThis.document = { createElement: tag => new El(tag) };

export function findAll(el, pred, out = []) {
  for (const n of el.childNodes) {
    if (typeof n === 'string') continue;
    if (pred(n)) out.push(n);
    findAll(n, pred, out);
  }
  return out;
}
