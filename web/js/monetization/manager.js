// Wallet, cosmetic ownership and match rewards.
(function (root) {
  'use strict';

  const { MONETIZATION_CONFIG, COSMETIC_CATALOG } = typeof module !== 'undefined' && module.exports
    ? require('./catalog.js')
    : root.ChessNovaCatalog;
  const AdsGateway = typeof module !== 'undefined' && module.exports
    ? require('./ads.js')
    : root.ChessNovaAds;
  const billing = typeof module !== 'undefined' && module.exports
    ? require('./billing.js')
    : root.ChessNovaBilling;

  const STORAGE_KEY = 'chess_nova_monetization_v1';

  class MonetizationManager {
    constructor() {
      this.state = this._defaultState();
      this.ads = new AdsGateway(MONETIZATION_CONFIG.admob, () => this.isAdFree());
      this.adInProgress = false;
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
      return this.ads.getNativeRuntime();
    }

    init() {
      return this.ads.init();
    }

    async showLobbyBanner() {
      const visible = await this.ads.showLobbyBanner();
      this.notify();
      return visible;
    }

    async hideLobbyBanner() {
      await this.ads.hideLobbyBanner();
      this.notify();
    }

    async maybeShowPostMatchInterstitial() {
      if (!this.canShowInterstitial() || this.adInProgress) return { shown: false };
      this.adInProgress = true;
      try {
        const result = await this.ads.showInterstitial();
        if (result.shown) {
          this.state.lastInterstitialAt = Date.now();
          this.save();
        }
        return result;
      } finally {
        this.adInProgress = false;
      }
    }

    async showRewardedAd(purposeTitle = 'Получить награду') {
      if (this.adInProgress || this.isAdFree()) return { rewarded: false, cancelled: true };
      this.adInProgress = true;
      try {
        const result = await this.ads.showRewardedAd(purposeTitle);
        if (result.rewarded) {
          this.state.totalAdsWatched = (this.state.totalAdsWatched || 0) + 1;
          this.save();
        }
        return result;
      } finally {
        this.adInProgress = false;
      }
    }

    async purchaseRemoveAds() {
      const result = await billing.purchase();
      if (result.ok) this.applyStoreOwnership({ status: 'purchased' });
      return result;
    }

    applyStoreOwnership(result) {
      if (!['purchased', 'none', 'pending'].includes(result?.status)) return;
      const owned = result.status === 'purchased';
      if (this.state.adFree === owned) return;
      this.state.adFree = owned;
      if (owned) this.hideLobbyBanner();
      this.save();
    }

    async restorePurchases() {
      try {
        const result = await billing.restore();
        this.applyStoreOwnership(result);
        return result?.status;
      } catch {
        return 'unavailable';
      }
    }

    async connectBilling() {
      if (!billing.isNative()) return;
      await root.chessAudience?.ready;
      if (root.chessAudience?.allowsNetworkAndStore() === false) return;
      billing.listen(result => this.applyStoreOwnership(result))?.catch(() => {});
      this.restorePurchases();
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') this.restorePurchases();
      });
    }

    getVipOffer() {
      return billing.getOffer();
    }

    activateVipPreview() {
      if (billing.isNative()) return false;
      this.state.adFree = true;
      this.hideLobbyBanner();
      this.save();
      return true;
    }

    setWebAdModalHandler(fn) {
      this.ads.webAdModalHandler = fn;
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
