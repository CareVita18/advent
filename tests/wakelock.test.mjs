import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWakeLock } from '../js/wakelock.js';

function fakes() {
  const state = { requests: 0, released: 0, visibility: 'visible', listeners: {} };
  const nav = {
    wakeLock: {
      request: async () => { state.requests++; return { release: async () => { state.released++; } }; },
    },
  };
  const doc = {
    get visibilityState() { return state.visibility; },
    addEventListener: (t, fn) => { state.listeners[t] = fn; },
    removeEventListener: t => { delete state.listeners[t]; },
  };
  return { state, nav, doc };
}

test('acquire requests a screen wake lock and release lets it go', async () => {
  const { state, nav, doc } = fakes();
  const lock = createWakeLock(nav, doc);
  await lock.acquire();
  assert.equal(state.requests, 1);
  lock.release();
  assert.equal(state.released, 1);
});

test('the lock is re-requested when the page becomes visible again while wanted', async () => {
  const { state, nav, doc } = fakes();
  const lock = createWakeLock(nav, doc);
  await lock.acquire();
  state.visibility = 'visible';
  await state.listeners.visibilitychange();
  assert.equal(state.requests, 2);
  lock.release();
  assert.equal(state.listeners.visibilitychange, undefined);
});

test('acquiring twice requests only once', async () => {
  const { state, nav, doc } = fakes();
  const lock = createWakeLock(nav, doc);
  await lock.acquire();
  await lock.acquire();
  assert.equal(state.requests, 1);
});

test('browsers without wake lock do not throw', async () => {
  const lock = createWakeLock({}, { addEventListener() {}, removeEventListener() {} });
  await lock.acquire();
  lock.release();
});
