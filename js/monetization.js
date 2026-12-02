// Monetization, AdMob Bridge, Cosmetic Shop & Google Play Billing Adapter
(function (root) {
  'use strict';

  const MONETIZATION_CONFIG = {
    // Official Google AdMob Android TEST Ad Unit IDs.
    // Replace these with your real AdMob IDs from https://admob.google.com before publishing release AAB!
    admob: {
      appId: 'ca-app-pub-3940256099942544~3347511713',
      bannerId: 'ca-app-pub-3940256099942544/6300978111',
      interstitialId: 'ca-app-pub-3940256099942544/1033173712',
      rewardedId: 'ca-app-pub-3940256099942544/5224354917',
      useTestAds: true
    },
    billing: {
      vipProductId: 'chess_nova_remove_ads',
      vipPriceLabel: '2,99 $'
    },
    rules: {
      interstitialCooldownMs: 120000, // Minimum 2 minutes between interstitial ads
      minCompletedGamesForInterstitial: 2, // Never show interstitial on user's 1st game
      baseFreeCustomDeckSlots: 2,
      maxExtraDeckSlots: 8,
      deckSlotCoinPrice: 90,
      rewardCoinsPerAd: 60,
      matchCoins: { win: 25, draw: 12, loss: 8 }
    }
  };

  const COSMETIC_CATALOG = [
    // Board themes
    {
      id: 'board_auto',
      kind: 'board',
      themeValue: 'auto',
      name: 'По умолчанию (Режим)',
      icon: '🎭',
      desc: 'Магическая арена в Нове и дерево в Классике',
      priceCoins: 0,
      adsRequired: 0,
      freeDefault: true
    },
    {
      id: 'board_arcane',
      kind: 'board',
      themeValue: 'arcane',
      name: 'Сумеречная Арена',
      icon: '🔮',
      desc: 'Золотая окантовка и тёмно-сапфировые клетки',
      priceCoins: 0,
      adsRequired: 0,
      freeDefault: true
    },
    {
      id: 'board_emerald',
      kind: 'board',
      themeValue: 'emerald',
      name: 'Изумрудная Роща',
      icon: '🌿',
      desc: 'Благородный нефрит и тёплое дерево друидов',
      priceCoins: 120,
      adsRequired: 2,
      freeDefault: false
    },
    {
      id: 'board_frost',
      kind: 'board',
      themeValue: 'frost',
      name: 'Ледяная Цитадель',
      icon: '❄️',
      desc: 'Морозный кристалл и глубокий северный лёд',
      priceCoins: 180,
      adsRequired: 2,
      freeDefault: false
    },
    {
      id: 'board_crimson',
      kind: 'board',
      themeValue: 'crimson',
      name: 'Алый Трон',
      icon: '🔥',
      desc: 'Рубиновый обсидиан и пылающие грани доски',
      priceCoins: 240,
      adsRequired: 3,
      freeDefault: false
    },

    // Piece sets
    {
      id: 'pieces_auto',
      kind: 'pieces',
      themeValue: 'auto',
      name: 'По умолчанию (Режим)',
      icon: '♟️',
      desc: 'Аркана в карточном режиме и Классика в обычном',
      priceCoins: 0,
      adsRequired: 0,
      freeDefault: true
    },
    {
      id: 'pieces_arcane',
      kind: 'pieces',
      themeValue: 'arcane',
      name: 'Солнце и Тень',
      icon: '⚔️',
      desc: 'Уникальный фэнтези-набор с рунами маны',
      priceCoins: 0,
      adsRequired: 0,
      freeDefault: true
    },
    {
      id: 'pieces_gold',
      kind: 'pieces',
      themeValue: 'gold',
      name: 'Имперское Золото',
      icon: '👑',
      desc: 'Королевский золотой орден против ониксового легиона',
      priceCoins: 200,
      adsRequired: 3,
      freeDefault: false
    },
    {
      id: 'pieces_frost',
      kind: 'pieces',
      themeValue: 'frost',
      name: 'Кристаллы Севера',
      icon: '💎',
      desc: 'Сверкающий ледяной сапфир против глубинной бездны',
      priceCoins: 200,
      adsRequired: 3,
      freeDefault: false
    }
  ];

  const STORAGE_KEY = 'chess_nova_monetization_v1';

  class MonetizationManager {
    constructor() {
      this.state = this._defaultState();
      this.adMobReady = false;
      this.bannerVisible = false;
      this.interstitialLoaded = false;
      this.rewardedLoaded = false;
      this.listeners = new Set();
      this.load();
    }

    _defaultState() {
      return {
        coins: 100,
        adFree: false,
        completedGames: 0,
        lastInterstitialAt: 0,
        extraDeckSlots: 0,
        unlockedSkins: ['board_auto', 'board_arcane', 'pieces_auto', 'pieces_arcane'],
        selectedBoardSkin: 'board_auto',
        selectedPieceSkin: 'pieces_auto',
        adWatchProgress: {},
        totalAdsWatched: 0
      };
    }

    load() {
      try {
        if (typeof localStorage !== 'undefined') {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') {
              const def = this._defaultState();
              this.state = {
                ...def,
                ...parsed,
                unlockedSkins: Array.from(new Set([...(def.unlockedSkins), ...(Array.isArray(parsed.unlockedSkins) ? parsed.unlockedSkins : [])])),
                adWatchProgress: { ...(parsed.adWatchProgress || {}) }
              };
            }
          }
        }
      } catch (e) {
        this.state = this._defaultState();
      }
      return this.state;
    }

    save() {
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
        }
      } catch (e) {}
      this.notify();
    }

    onChange(cb) {
      if (typeof cb === 'function') this.listeners.add(cb);
      return () => this.listeners.delete(cb);
    }

    notify() {
      this.listeners.forEach(cb => {
        try { cb(this.state); } catch (e) {}
      });
    }

    getCoins() {
      return Math.max(0, Number(this.state.coins) || 0);
    }

    addCoins(amount, reason = '') {
      const delta = Math.max(0, Math.round(Number(amount) || 0));
      if (!delta) return this.getCoins();
      this.state.coins = this.getCoins() + delta;
      this.save();
      if (root.logger) {
        root.logger.info('COINS', `+${delta} монет (${reason})`, { total: this.state.coins });
      }
      return this.state.coins;
    }

    isAdFree() {
      return Boolean(this.state.adFree);
    }

    getCustomDeckLimit() {
      if (this.isAdFree()) return 99;
      const extra = Math.min(MONETIZATION_CONFIG.rules.maxExtraDeckSlots, Math.max(0, Number(this.state.extraDeckSlots) || 0));
      return MONETIZATION_CONFIG.rules.baseFreeCustomDeckSlots + extra;
    }

    canCreateCustomDeck(currentCustomCount) {
      return Number(currentCustomCount || 0) < this.getCustomDeckLimit();
    }

    hasSkin(skinId) {
      if (this.isAdFree()) return true;
      const item = COSMETIC_CATALOG.find(s => s.id === skinId);
      if (item && item.freeDefault) return true;
      return Array.isArray(this.state.unlockedSkins) && this.state.unlockedSkins.includes(skinId);
    }

    getSkinProgress(skinId) {
      return Math.max(0, Number((this.state.adWatchProgress || {})[skinId]) || 0);
    }

    selectSkin(skinId) {
      const item = COSMETIC_CATALOG.find(s => s.id === skinId);
      if (!item || !this.hasSkin(skinId)) return false;
      if (item.kind === 'board') {
        this.state.selectedBoardSkin = item.id;
      } else if (item.kind === 'pieces') {
        this.state.selectedPieceSkin = item.id;
      }
      this.save();
      return true;
    }

    buySkinWithCoins(skinId) {
      const item = COSMETIC_CATALOG.find(s => s.id === skinId);
      if (!item) return { ok: false, error: 'Скин не найден' };
      if (this.hasSkin(skinId)) {
        this.selectSkin(skinId);
        return { ok: true, alreadyUnlocked: true };
      }
      const price = Number(item.priceCoins) || 0;
      if (this.getCoins() < price) {
        return { ok: false, error: `Недостаточно монет (нужно ${price} 🪙)` };
      }
      this.state.coins = this.getCoins() - price;
      if (!this.state.unlockedSkins.includes(skinId)) {
        this.state.unlockedSkins.push(skinId);
      }
      this.selectSkin(skinId);
      return { ok: true, unlocked: item };
    }

    unlockSkinWithAdProgress(skinId) {
      const item = COSMETIC_CATALOG.find(s => s.id === skinId);
      if (!item) return { ok: false, unlocked: false };
      if (this.hasSkin(skinId)) {
        this.selectSkin(skinId);
        return { ok: true, unlocked: true };
      }
      const needed = Math.max(1, Number(item.adsRequired) || 1);
      const next = this.getSkinProgress(skinId) + 1;
      this.state.adWatchProgress[skinId] = next;
      let unlockedNow = false;
      if (next >= needed) {
        if (!this.state.unlockedSkins.includes(skinId)) {
          this.state.unlockedSkins.push(skinId);
        }
        this.selectSkin(skinId);
        unlockedNow = true;
      }
      this.save();
      return { ok: true, unlocked: unlockedNow, progress: next, required: needed, item };
    }

    unlockDeckSlotWithCoins() {
      const limit = this.getCustomDeckLimit();
      const maxTotal = MONETIZATION_CONFIG.rules.baseFreeCustomDeckSlots + MONETIZATION_CONFIG.rules.maxExtraDeckSlots;
      if (limit >= maxTotal) return { ok: false, error: 'Достигнут максимум слотов колод' };
      const cost = MONETIZATION_CONFIG.rules.deckSlotCoinPrice;
      if (this.getCoins() < cost) return { ok: false, error: `Нужно ${cost} 🪙 монет` };
      this.state.coins = this.getCoins() - cost;
      this.state.extraDeckSlots = (this.state.extraDeckSlots || 0) + 1;
      this.save();
      return { ok: true, newLimit: this.getCustomDeckLimit() };
    }

    unlockDeckSlotWithAdReward() {
      const maxTotal = MONETIZATION_CONFIG.rules.baseFreeCustomDeckSlots + MONETIZATION_CONFIG.rules.maxExtraDeckSlots;
      if (this.getCustomDeckLimit() >= maxTotal) return { ok: false };
      this.state.extraDeckSlots = (this.state.extraDeckSlots || 0) + 1;
      this.save();
      return { ok: true, newLimit: this.getCustomDeckLimit() };
    }

    resolveBoardTheme(gameVariant = 'cards') {
      const skinId = this.state.selectedBoardSkin || 'board_auto';
      const item = COSMETIC_CATALOG.find(s => s.id === skinId);
      if (item && item.themeValue !== 'auto' && this.hasSkin(skinId)) {
        return item.themeValue;
      }
      return gameVariant === 'cards' ? 'arcane' : 'classic';
    }

    resolvePieceTheme(gameVariant = 'cards') {
      const skinId = this.state.selectedPieceSkin || 'pieces_auto';
      const item = COSMETIC_CATALOG.find(s => s.id === skinId);
      if (item && item.themeValue !== 'auto' && this.hasSkin(skinId)) {
        return item.themeValue;
      }
      return gameVariant === 'cards' ? 'arcane' : 'classic';
    }

    recordMatchFinished(outcome = 'draw') {
      this.state.completedGames = (Number(this.state.completedGames) || 0) + 1;
      const map = MONETIZATION_CONFIG.rules.matchCoins;
      const reward = outcome === 'win' ? map.win : (outcome === 'loss' ? map.loss : map.draw);
      this.state.coins = this.getCoins() + reward;
      this.save();
      return { reward, completedGames: this.state.completedGames, coins: this.state.coins };
    }

    canShowInterstitial(nowMs = Date.now()) {
      if (this.isAdFree()) return false;
      if ((Number(this.state.completedGames) || 0) < MONETIZATION_CONFIG.rules.minCompletedGamesForInterstitial) {
        return false;
      }
      const last = Number(this.state.lastInterstitialAt) || 0;
      return (nowMs - last) >= MONETIZATION_CONFIG.rules.interstitialCooldownMs;
    }

    getNativeRuntime() {
      if (typeof window === 'undefined') return 'node';
      if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob) {
        return 'capacitor-admob';
      }
      if (window.AndroidAds && typeof window.AndroidAds.showRewarded === 'function') {
        return 'android-js-bridge';
      }
      return 'web-preview';
    }

    async init() {
      const runtime = this.getNativeRuntime();
      if (runtime === 'capacitor-admob' && !this.adMobReady) {
        try {
          const AdMob = window.Capacitor.Plugins.AdMob;
          await AdMob.initialize({
            initializeForTesting: MONETIZATION_CONFIG.admob.useTestAds
          });
          this.adMobReady = true;
          this._preloadNativeAds();
        } catch (e) {
          if (root.logger) root.logger.warn('ADMOB', 'Init error', { err: String(e) });
        }
      }
      return runtime;
    }

    async _preloadNativeAds() {
      const AdMob = window.Capacitor?.Plugins?.AdMob;
      if (!AdMob) return;
      if (!this.isAdFree() && !this.interstitialLoaded) {
        AdMob.prepareInterstitial({
          adId: MONETIZATION_CONFIG.admob.interstitialId,
          isTesting: MONETIZATION_CONFIG.admob.useTestAds
        }).then(() => { this.interstitialLoaded = true; }).catch(() => {});
      }
      if (!this.rewardedLoaded) {
        AdMob.prepareRewardVideoAd({
          adId: MONETIZATION_CONFIG.admob.rewardedId,
          isTesting: MONETIZATION_CONFIG.admob.useTestAds
        }).then(() => { this.rewardedLoaded = true; }).catch(() => {});
      }
    }

    async showLobbyBanner() {
      if (this.isAdFree()) {
        await this.hideLobbyBanner();
        return false;
      }
      const runtime = this.getNativeRuntime();
      this.bannerVisible = true;
      if (runtime === 'capacitor-admob') {
        try {
          const AdMob = window.Capacitor.Plugins.AdMob;
          await AdMob.showBanner({
            adId: MONETIZATION_CONFIG.admob.bannerId,
            adSize: 'ADAPTIVE_BANNER',
            position: 'BOTTOM_CENTER',
            margin: 0,
            isTesting: MONETIZATION_CONFIG.admob.useTestAds
          });
        } catch (e) {}
      } else if (runtime === 'android-js-bridge' && typeof window.AndroidAds.showBanner === 'function') {
        try { window.AndroidAds.showBanner(MONETIZATION_CONFIG.admob.bannerId); } catch (e) {}
      }
      this.notify();
      return true;
    }

    async hideLobbyBanner() {
      this.bannerVisible = false;
      const runtime = this.getNativeRuntime();
      if (runtime === 'capacitor-admob') {
        try { await window.Capacitor.Plugins.AdMob.hideBanner(); } catch (e) {}
      } else if (runtime === 'android-js-bridge' && typeof window.AndroidAds.hideBanner === 'function') {
        try { window.AndroidAds.hideBanner(); } catch (e) {}
      }
      this.notify();
    }

    async maybeShowPostMatchInterstitial() {
      if (!this.canShowInterstitial()) return { shown: false, reason: 'cooldown_or_vip' };
      const runtime = this.getNativeRuntime();
      this.state.lastInterstitialAt = Date.now();
      this.save();

      if (runtime === 'capacitor-admob') {
        try {
          const AdMob = window.Capacitor.Plugins.AdMob;
          if (!this.interstitialLoaded) {
            await AdMob.prepareInterstitial({
              adId: MONETIZATION_CONFIG.admob.interstitialId,
              isTesting: MONETIZATION_CONFIG.admob.useTestAds
            });
          }
          await AdMob.showInterstitial();
          this.interstitialLoaded = false;
          this._preloadNativeAds();
          return { shown: true, runtime };
        } catch (e) {
          return { shown: false, error: String(e) };
        }
      }

      if (runtime === 'android-js-bridge' && typeof window.AndroidAds.showInterstitial === 'function') {
        try {
          window.AndroidAds.showInterstitial(MONETIZATION_CONFIG.admob.interstitialId);
          return { shown: true, runtime };
        } catch (e) {
          return { shown: false, error: String(e) };
        }
      }

      // Clean non-intrusive web ad simulation preview
      if (typeof this._webAdModalHandler === 'function') {
        await this._webAdModalHandler({
          type: 'interstitial',
          durationSec: 3,
          title: 'Рекламная пауза после партии',
          rewardText: 'Отключите всю рекламу в Магазине (VIP)'
        });
        return { shown: true, runtime: 'web-preview' };
      }

      return { shown: false, runtime: 'headless' };
    }

    async showRewardedAd(purposeTitle = 'Получить награду') {
      const runtime = this.getNativeRuntime();

      if (runtime === 'capacitor-admob') {
        try {
          const AdMob = window.Capacitor.Plugins.AdMob;
          if (!this.rewardedLoaded) {
            await AdMob.prepareRewardVideoAd({
              adId: MONETIZATION_CONFIG.admob.rewardedId,
              isTesting: MONETIZATION_CONFIG.admob.useTestAds
            });
          }
          const reward = await AdMob.showRewardVideoAd();
          this.rewardedLoaded = false;
          this._preloadNativeAds();
          if (reward) {
            this.state.totalAdsWatched = (this.state.totalAdsWatched || 0) + 1;
            this.save();
            return { rewarded: true, runtime };
          }
          return { rewarded: false, cancelled: true, runtime };
        } catch (e) {
          return { rewarded: false, error: String(e), runtime };
        }
      }

      if (runtime === 'android-js-bridge') {
        return new Promise((resolve) => {
          window.__onAndroidRewardedAdResult = (ok) => {
            if (ok) {
              this.state.totalAdsWatched = (this.state.totalAdsWatched || 0) + 1;
              this.save();
            }
            resolve({ rewarded: Boolean(ok), runtime });
          };
          try {
            window.AndroidAds.showRewarded(MONETIZATION_CONFIG.admob.rewardedId);
          } catch (e) {
            resolve({ rewarded: false, error: String(e), runtime });
          }
        });
      }

      if (typeof this._webAdModalHandler === 'function') {
        const completed = await this._webAdModalHandler({
          type: 'rewarded',
          durationSec: 4,
          title: purposeTitle,
          rewardText: 'Досмотрите ролик до конца, чтобы получить награду'
        });
        if (completed) {
          this.state.totalAdsWatched = (this.state.totalAdsWatched || 0) + 1;
          this.save();
          return { rewarded: true, runtime: 'web-preview' };
        }
        return { rewarded: false, cancelled: true, runtime: 'web-preview' };
      }

      // Direct non-DOM fallback for tests
      this.state.totalAdsWatched = (this.state.totalAdsWatched || 0) + 1;
      this.save();
      return { rewarded: true, runtime: 'headless' };
    }

    async purchaseRemoveAds() {
      const productId = MONETIZATION_CONFIG.billing.vipProductId;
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
            this.state.adFree = true;
            await this.hideLobbyBanner();
            this.save();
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
            this.state.adFree = true;
            await this.hideLobbyBanner();
            this.save();
            return { ok: true, method: 'android-billing' };
          }
          return { ok: false, cancelled: true };
        } catch (e) {
          return { ok: false, error: String(e) };
        }
      }

      // 3. No native Play Store billing attached in web/debug build
      return {
        ok: false,
        needsStoreBuild: true,
        error: 'Покупки Google Play станут активны после публикации .aab в Play Console (используйте тестовую активацию в превью).'
      };
    }

    activateVipPreview() {
      this.state.adFree = true;
      this.hideLobbyBanner();
      this.save();
      return true;
    }

    setWebAdModalHandler(fn) {
      this._webAdModalHandler = fn;
    }
  }

  const instance = new MonetizationManager();

  if (typeof window !== 'undefined') {
    window.MONETIZATION_CONFIG = MONETIZATION_CONFIG;
    window.COSMETIC_CATALOG = COSMETIC_CATALOG;
    window.MonetizationManager = MonetizationManager;
    window.monetization = instance;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      MONETIZATION_CONFIG,
      COSMETIC_CATALOG,
      MonetizationManager,
      monetization: instance
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);
