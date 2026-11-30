// Hält das Display wach, solange eine Übung oder ein Timer läuft (Safari 16.4+, Home-Bildschirm-App ab iOS 18.4).
export function createWakeLock(nav = globalThis.navigator, doc = globalThis.document) {
  let sentinel = null;
  let wanted = false;

  async function grab() {
    try {
      sentinel = (await nav?.wakeLock?.request('screen')) ?? null;
    } catch {
      sentinel = null;
    }
  }

  // iOS gibt die Sperre beim Wechsel in den Hintergrund frei – beim Zurückkommen neu holen.
  const onVisible = async () => {
    if (wanted && doc?.visibilityState === 'visible') await grab();
  };

  return {
    async acquire() {
      if (wanted) return;
      wanted = true;
      doc?.addEventListener?.('visibilitychange', onVisible);
      await grab();
    },
    release() {
      wanted = false;
      doc?.removeEventListener?.('visibilitychange', onVisible);
      try {
        sentinel?.release();
      } catch {
        /* egal */
      }
      sentinel = null;
    },
  };
}
