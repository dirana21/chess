(function (root) {
  'use strict';

  const capacitor = () => typeof window === 'undefined' ? null : window.Capacitor;
  const isNative = () => Boolean(capacitor()?.isNativePlatform?.());
  const store = () => typeof window !== 'undefined' &&
    window.chessAudience?.allowsNetworkAndStore() !== false
    ? capacitor()?.Plugins?.NovaBilling : undefined;

  async function purchase() {
    try {
      const result = await store()?.purchase();
      switch (result?.status) {
        case 'purchased': return { ok: true };
        case 'cancelled': return { ok: false, cancelled: true };
        case 'pending': return { ok: false, error: 'Google Play обрабатывает оплату. VIP включится после подтверждения.' };
        default: return { ok: false, needsStoreBuild: !isNative(), error: 'Покупка недоступна в Google Play.' };
      }
    } catch {
      return { ok: false, error: 'Не удалось связаться с Google Play. Попробуйте ещё раз.' };
    }
  }

  const billing = {
    isNative,
    purchase,
    restore: () => store()?.restore(),
    getOffer: () => store()?.getOffer(),
    listen: callback => store()?.addListener('ownershipChanged', callback)
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = billing;
  else root.ChessNovaBilling = billing;
})(typeof window !== 'undefined' ? window : globalThis);
