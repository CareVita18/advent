// localStorage mit Netz: Fällt der Speicher aus (privater Modus, blockiert), läuft alles im Arbeitsspeicher weiter.

export function createStore(getBackend) {
  const memory = new Map();
  const backend = () => {
    try {
      return getBackend() || null;
    } catch {
      return null;
    }
  };

  return {
    get(key, fallback = null) {
      let raw = null;
      try {
        raw = backend()?.getItem(key) ?? null;
      } catch {
        raw = null;
      }
      if (raw === null && memory.has(key)) raw = memory.get(key);
      if (raw === null) return fallback;
      try {
        return JSON.parse(raw);
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      const raw = JSON.stringify(value);
      memory.set(key, raw);
      try {
        backend()?.setItem(key, raw);
      } catch {
        /* Arbeitsspeicher reicht */
      }
    },
    remove(key) {
      memory.delete(key);
      try {
        backend()?.removeItem(key);
      } catch {
        /* egal */
      }
    },
  };
}

export const store = createStore(() => globalThis.localStorage);
