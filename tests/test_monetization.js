const assert = require('node:assert/strict');
const { test } = require('node:test');
const { MonetizationManager } = require('../web/js/monetization/manager.js');

test('existing balances, skins and deck slots survive reload', () => {
  const storage = new Map();
  global.localStorage = {
    getItem: key => storage.get(key),
    setItem: (key, value) => storage.set(key, value)
  };
  try {
    const manager = new MonetizationManager();
    manager.addCoins(200);
    assert.ok(manager.buySkinWithCoins('board_emerald').ok);
    assert.ok(manager.unlockDeckSlotWithCoins().ok);
    const reloaded = new MonetizationManager();
    assert.equal(reloaded.getCoins(), 90);
    assert.equal(reloaded.resolveBoardTheme('cards'), 'emerald');
    assert.equal(reloaded.getCustomDeckLimit(), 3);
  } finally {
    delete global.localStorage;
  }
});

test('only one rewarded ad can complete at a time', async () => {
  const manager = new MonetizationManager();
  let finishAd;
  manager.setWebAdModalHandler(() => new Promise(resolve => { finishAd = resolve; }));

  const first = manager.showRewardedAd();
  assert.equal((await manager.showRewardedAd()).rewarded, false);
  finishAd(true);

  assert.equal((await first).rewarded, true);
  assert.equal(manager.state.totalAdsWatched, 1);
});

test('dismissing a native rewarded ad settles without a reward and allows another ad', async () => {
  const listeners = new Map();
  let dismissAd = true;
  const adMob = {
    initialize: async () => {},
    prepareInterstitial: async () => {},
    prepareRewardVideoAd: async () => {},
    async addListener(event, listener) {
      listeners.set(event, listener);
      return { remove: async () => listeners.delete(event) };
    },
    showRewardVideoAd() {
      if (dismissAd) {
        listeners.get('onRewardedVideoAdDismissed')();
        return new Promise(() => {});
      }
      return Promise.resolve({ amount: 1, type: 'reward' });
    }
  };
  global.window = { Capacitor: { Plugins: { AdMob: adMob } } };
  try {
    const manager = new MonetizationManager();
    assert.equal((await manager.showRewardedAd()).rewarded, false);
    assert.equal(manager.state.totalAdsWatched, 0);
    assert.equal(listeners.size, 0);

    dismissAd = false;
    assert.equal((await manager.showRewardedAd()).rewarded, true);
    assert.equal(manager.state.totalAdsWatched, 1);
    assert.equal(listeners.size, 0);
  } finally {
    delete global.window;
  }
});

test('Android without billing does not offer free VIP activation in place of a purchase', async () => {
  global.window = { Capacitor: { isNativePlatform: () => true } };
  try {
    const manager = new MonetizationManager();
    const result = await manager.purchaseRemoveAds();
    assert.equal(result.ok, false);
    assert.equal(result.needsStoreBuild, false);
    assert.equal(manager.isAdFree(), false);
  } finally {
    delete global.window;
  }
});

test('Play pending purchase grants nothing, completed purchase restores VIP, refund revokes VIP', async () => {
  let purchaseStatus = 'pending';
  let restoredStatus = 'purchased';
  const store = {
    purchase: async () => ({ status: purchaseStatus }),
    restore: async () => ({ status: restoredStatus }),
    getOffer: async () => ({ available: true, price: '1,99 $' })
  };
  global.window = { Capacitor: { isNativePlatform: () => true, Plugins: { NovaBilling: store } } };
  try {
    const manager = new MonetizationManager();
    assert.equal((await manager.getVipOffer()).price, '1,99 $');
    assert.equal((await manager.purchaseRemoveAds()).ok, false);
    assert.equal(manager.isAdFree(), false);
    purchaseStatus = 'cancelled';
    assert.equal((await manager.purchaseRemoveAds()).cancelled, true);
    purchaseStatus = 'purchased';
    assert.equal((await manager.purchaseRemoveAds()).ok, true);
    assert.equal(manager.isAdFree(), true);
    const reinstalled = new MonetizationManager();
    assert.equal(await reinstalled.restorePurchases(), 'purchased');
    assert.equal(reinstalled.isAdFree(), true);
    assert.equal((await reinstalled.showRewardedAd()).rewarded, false);
    restoredStatus = 'unavailable';
    await reinstalled.restorePurchases();
    assert.equal(reinstalled.isAdFree(), true);
    restoredStatus = 'none';
    await reinstalled.restorePurchases();
    assert.equal(reinstalled.isAdFree(), false);
  } finally {
    delete global.window;
  }
});

test('restricted Android profile never starts AdMob or Play checkout', async () => {
  let requested = false;
  const failIfCalled = () => { requested = true; };
  // With CommonJS, the ads adapter receives globalThis as its root.
  global.chessAudience = { ready: Promise.resolve(), allowsNetworkAndStore: () => false };
  global.window = {
    chessAudience: global.chessAudience,
    Capacitor: {
      isNativePlatform: () => true,
      Plugins: { AdMob: { initialize: failIfCalled }, NovaBilling: { purchase: failIfCalled } }
    }
  };
  try {
    const manager = new MonetizationManager();
    assert.equal((await manager.showRewardedAd()).rewarded, false);
    assert.equal(await manager.showLobbyBanner(), false);
    assert.equal((await manager.purchaseRemoveAds()).ok, false);
    assert.equal(requested, false);
  } finally {
    delete global.chessAudience;
    delete global.window;
  }
});
