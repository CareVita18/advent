import { DAYS, isUnlocked, todayDoor, unlockLabel, unlockAt } from './schedule.js';
import { unlockBundle, decryptJson, normalizePass } from './crypto.js';
import { store } from './storage.js';
import { renderDoor } from './door.js';
import { h } from './dom.js';

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const demo = params.has('demo');
const fixedNow = demo && params.get('now') ? new Date(params.get('now')) : null;
const now = () => (fixedNow && !Number.isNaN(fixedNow.getTime()) ? new Date(fixedNow) : new Date());

// Feste, "zufällig" aussehende Reihenfolge – ändert sich nicht beim Neuladen.
const ORDER = [7, 15, 1, 22, 10, 4, 18, 12, 6, 3, 20, 9, 14, 24, 11, 2, 17, 23, 5, 13, 21, 8, 16, 19];
const COLORS = ['#2f5d4c', '#8f3440', '#2c4866', '#5b3a58', '#7a5a26'];
const SITUATION = {
  'morning:together': { icon: '☕', label: 'Morgens im Bett' },
  'evening:together': { icon: '🛋️', label: 'Abends auf der Couch' },
  'evening:olivia': { icon: '🕯️', label: 'Zeit für dich' },
  'morning:finale': { icon: '🎄', label: 'Heiligabend' },
};

const situation = day => SITUATION[`${DAYS[day].slot}:${DAYS[day].mode}`];

function openerText(day, today = false) {
  const { mode, opener } = DAYS[day];
  if (mode === 'olivia') return 'Nur für Olivia';
  if (mode === 'finale') return 'Zusammen – auf Olivias Handy';
  return `${today ? 'Heute öffnet' : 'Öffnet'}: ${opener}`;
}

let source = null; // { has(day): boolean, get(day): Promise<door|null> }
let cleanups = [];
let currentKey = null;
let currentSalt = null;
let lastFetch = 0;

// ---------- Bildschirme ----------
function show(id) {
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id;
}

function showMessage(text) {
  $('message-text').textContent = text;
  show('screen-message');
}

function toast(text) {
  const t = $('toast');
  t.textContent = text;
  t.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('show'), 2800);
}

// ---------- Daten ----------
async function loadDemo() {
  const res = await fetch('demo/doors.json', { cache: 'no-cache' });
  const data = await res.json();
  return { has: d => Boolean(data.doors[d]), get: async d => data.doors[d] ?? null };
}

async function loadBundle() {
  lastFetch = Date.now();
  try {
    const res = await fetch('data/doors.json', { cache: 'no-cache' });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

function useBundle(bundle, key) {
  currentKey = key;
  currentSalt = bundle.salt;
  source = bundleSource(bundle, key);
  showPhoto(bundle, key);
}

// Euer Foto liegt verschlüsselt im Bündel und blendet erst nach dem Zauberwort ein.
async function showPhoto(bundle, key) {
  if (!bundle.photo) return;
  const url = await decryptJson(key, bundle.photo);
  if (typeof url !== 'string' || !url.startsWith('data:image/jpeg;base64,')) return;
  const el = $('hero-photo');
  el.style.backgroundImage = `url("${url}")`;
  $('screen-calendar').classList.add('has-photo');
  void el.offsetWidth; // Startzustand festhalten, damit das Einblenden auch ohne Animations-Frame klappt
  el.classList.add('show');
}

// Die Home-Bildschirm-App lädt oft nicht neu – neue Türchen deshalb selbst nachholen.
async function refetchBundle() {
  if (demo || !currentKey) return;
  const fresh = await loadBundle();
  if (!fresh) return;
  if (fresh.salt !== currentSalt) {
    location.reload(); // neu verschlüsselt → Zauberwort neu abfragen
    return;
  }
  source = bundleSource(fresh, currentKey);
}

function bundleSource(bundle, key) {
  return {
    has: d => Boolean(bundle.doors[d]),
    get: d => (bundle.doors[d] ? decryptJson(key, bundle.doors[d]) : Promise.resolve(null)),
  };
}

// ---------- Zauberwort ----------
function showPass(bundle) {
  show('screen-pass');
  const form = $('pass-form');
  const input = $('pass-input');
  const button = $('pass-button');
  const error = $('pass-error');
  form.onsubmit = async e => {
    e.preventDefault();
    if (!input.value.trim()) return;
    button.disabled = true;
    button.textContent = 'Zaubere …';
    error.textContent = '';
    const key = await unlockBundle(input.value, bundle);
    button.disabled = false;
    button.textContent = 'Öffnen';
    if (!key) {
      error.textContent = 'Hmm, das war’s nicht. Nochmal?';
      input.classList.remove('shake');
      void input.offsetWidth;
      input.classList.add('shake');
      return;
    }
    store.set('advent.pass', normalizePass(input.value));
    input.blur();
    useBundle(bundle, key);
    showCalendar();
  };
}

// ---------- Kalender ----------
function renderToday() {
  const t = todayDoor(now());
  const box = $('today');
  box.replaceChildren();
  const n = now();
  if (t === null) {
    const before = n.getTime() < unlockAt(1).getTime() && n.getMonth() !== 11;
    box.append(h('div', { class: 'today' },
      h('div', { class: 'today-num', text: before ? '1' : '🎄' }),
      h('div', {},
        h('strong', { text: before ? 'Am 1. Dezember geht’s los' : 'Frohe Weihnachten!' }),
        h('span', { text: before ? 'Ab 17 Uhr ist das erste Türchen offen.' : 'Alle Türchen bleiben offen.' }))));
    return;
  }
  const s = situation(t);
  const open = isUnlocked(t, n);
  box.append(h('button', { class: 'today', onclick: () => tapDoor(t) },
    h('div', { class: 'today-num', text: String(t) }),
    h('div', {},
      h('strong', { text: `Heute: Türchen ${t}` }),
      h('span', { text: `${s.icon} ${s.label} · ${openerText(t, true)}` }),
      open ? null : h('span', { text: `Geht um ${String(unlockAt(t).getHours()).padStart(2, '0')}:00 Uhr auf` }))));
}

function renderGrid() {
  const n = now();
  const today = todayDoor(n);
  const grid = $('grid');
  grid.replaceChildren(...ORDER.map((day, i) => {
    const open = isUnlocked(day, n);
    const seen = open && store.get(`advent.seen.${day}`, false);
    const s = situation(day);
    const cls = ['tile',
      open ? (seen ? 'seen' : 'open') : 'locked',
      day === today && open && !seen ? 'is-today' : '',
      day === 24 ? 'big' : '', day === 6 ? 'wide' : ''].filter(Boolean).join(' ');
    const tile = h('button', {
      class: cls,
      style: `--tile:${COLORS[i % COLORS.length]}`,
      'aria-label': `Türchen ${day}, ${s.label}, ${open ? 'offen' : 'noch zu'}`,
      onclick: () => tapDoor(day, tile),
    },
    h('span', { class: 'tile-num', text: String(day) }),
    h('span', { class: 'tile-icon', text: s.icon }));
    return tile;
  }));
}

function showCalendar() {
  show('screen-calendar');
  renderToday();
  renderGrid();
}

function refresh() {
  if (!$('screen-calendar').hidden) {
    renderToday();
    renderGrid();
  }
}

// ---------- Türchen öffnen ----------
function tapDoor(day, tile) {
  if (!isUnlocked(day, now())) {
    const el = tile || document.querySelector(`.tile[aria-label^="Türchen ${day},"]`);
    if (el) {
      el.classList.remove('wiggle');
      void el.offsetWidth;
      el.classList.add('wiggle');
    }
    toast(`Geduld! Ab ${unlockLabel(day)}.`);
    return;
  }
  openDoor(day);
}

async function openDoor(day) {
  const s = situation(day);
  $('sheet-number').textContent = `Türchen ${day}`;
  $('sheet-situation').textContent = `${s.icon} ${s.label} · ${openerText(day)}`;
  const body = $('sheet-body');
  body.replaceChildren(h('div', { class: 'placeholder' }, h('div', { class: 'loader', style: 'margin:0 auto;border-color:rgba(0,0,0,.1);border-top-color:#b98a35' })));
  $('sheet').hidden = false;
  document.body.style.overflow = 'hidden';
  document.querySelector('.sheet-panel').scrollTop = 0;

  if (!demo && !source.has(day)) await refetchBundle();
  const door = source.has(day) ? await source.get(day) : null;
  cleanups = [];
  const ctx = { day, store, opener: DAYS[day].opener, demo, onClose: fn => cleanups.push(fn) };
  if (!door) {
    body.replaceChildren(h('div', { class: 'placeholder', html: 'Dieses Türchen wird noch gebastelt. 🛠️<br>Schau später nochmal rein.' }));
    return;
  }
  body.replaceChildren(renderDoor(door, ctx));
  store.set(`advent.seen.${day}`, true);
}

function closeDoor() {
  for (const fn of cleanups) {
    try { fn(); } catch { /* egal */ }
  }
  cleanups = [];
  $('sheet').hidden = true;
  document.body.style.overflow = '';
  refresh();
}

// ---------- Kleinkram ----------
function makeSnow() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const snow = $('snow');
  for (let i = 0; i < 28; i++) {
    const size = 2 + Math.random() * 3;
    snow.append(h('span', {
      class: 'flake',
      style: `left:${Math.random() * 100}%;width:${size}px;height:${size}px;opacity:${0.3 + Math.random() * 0.5};` +
        `--drift:${Math.round(Math.random() * 60 - 30)}px;animation-duration:${9 + Math.random() * 10}s;` +
        `animation-delay:-${Math.random() * 15}s`,
    }));
  }
}

function setupInstallHint() {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  if (!ios || standalone || store.get('advent.hintClosed', false)) return;
  $('install-hint').hidden = false;
  $('install-close').onclick = () => {
    $('install-hint').hidden = true;
    store.set('advent.hintClosed', true);
  };
}

function wireSheet() {
  for (const el of document.querySelectorAll('[data-close]')) el.addEventListener('click', closeDoor);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !$('sheet').hidden) closeDoor();
  });
}

// ---------- Start ----------
async function boot() {
  makeSnow();
  wireSheet();
  setupInstallHint();
  setInterval(refresh, 60000);
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden) return;
    if (Date.now() - lastFetch > 5 * 60 * 1000) await refetchBundle();
    refresh();
  });
  $('message-retry').onclick = () => location.reload();
  window.addEventListener('online', () => {
    if (!$('screen-message').hidden) location.reload();
  });

  if (demo) {
    $('demo-banner').hidden = false;
    source = await loadDemo();
    showCalendar();
    return;
  }

  const bundle = await loadBundle();
  if (!bundle) {
    showMessage('Der Kalender wird gerade noch eingerichtet. Schau gleich nochmal vorbei!');
    return;
  }
  const saved = store.get('advent.pass', null);
  if (saved) {
    const key = await unlockBundle(saved, bundle);
    if (key) {
      useBundle(bundle, key);
      showCalendar();
      return;
    }
    store.remove('advent.pass');
  }
  showPass(bundle);
}

boot();
