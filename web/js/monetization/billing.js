(function (root) {
  'use strict';

  async function requestRemoveAdsPurchase(productId) {
    // 1. PWA Digital Goods API (TWA / Google Play)
    if (typeof window !== 'undefined' && typeof window.getDigitalGoodsService === 'function') {
      try {
        const service = await window.getDigitalGoodsService('https://play.google.com/billing');
        const details = await service.getDetails([productId]);
        if (details && details.length > 0 && typeof window.PaymentRequest === 'function') {
          const req = new PaymentRequest(
            [{ supportedMethods: 'https://play.google.com/billing', data: { sku: productId } }],
            { total: { label: 'VIP — Без рекламы', amount: { currency: 'USD', value: '2.99' } } }
          );
          const resp = await req.show();
          await resp.complete('success');
          return { ok: true, method: 'play-digital-goods' };
        }
      } catch (e) {
        return { ok: false, cancelled: true, error: String(e) };
      }
    }

    // 2. Native Android Billing Bridge / Capacitor Billing
    if (typeof window !== 'undefined' && window.AndroidBilling && typeof window.AndroidBilling.purchase === 'function') {
      try {
        const ok = await window.AndroidBilling.purchase(productId);
        if (ok) {
          return { ok: true, method: 'android-billing' };
        }
        return { ok: false, cancelled: true };
      } catch (e) {
        return { ok: false, error: String(e) };
      }
    }

    const isNative = typeof window !== 'undefined' && window.Capacitor?.isNativePlatform?.();
    return {
      ok: false,
      needsStoreBuild: !isNative,
      error: 'Google Play Billing недоступен в этой сборке.'
    };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = requestRemoveAdsPurchase;
  else root.requestRemoveAdsPurchase = requestRemoveAdsPurchase;
})(typeof window !== 'undefined' ? window : globalThis);
