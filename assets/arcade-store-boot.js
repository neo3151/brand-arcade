/**
 * Loads the Capacitor + RevenueCat bridge when the vendor bundle is present,
 * then asks ArcadeStore to configure itself. A missing bundle, a web browser,
 * or a failed import leaves the store unavailable and does not throw.
 */
(async function () {
  let mod = null;
  try {
    mod = await import('./vendor/arcade-purchases.js');
  } catch (e) {
    /* Web/PWA and tests keep running with the store unavailable. */
  }

  const candidates = [window.Capacitor, mod && mod.Capacitor].filter(Boolean);
  const isNative = cap => typeof cap.isNativePlatform === 'function' && cap.isNativePlatform();
  const capacitor = candidates.find(isNative) ||
    candidates.find(cap => typeof cap.isNativePlatform === 'function') ||
    candidates[0] || null;
  if (!window.Capacitor && capacitor) window.Capacitor = capacitor;
  if (candidates.some(isNative)) {
    try {
      await import('./arcade-store-config.local.js');
    } catch (e) {
      /* Local native SDK-key override is optional. */
    }
  }
  window.ArcadeStoreNative = {
    Capacitor: capacitor,
    Purchases: mod && mod.Purchases
  };

  if (window.ArcadeStore && typeof window.ArcadeStore.init === 'function') {
    try {
      await window.ArcadeStore.init();
    } catch (e) {
      /* init reports failure on its return value */
    }
  }
})();
