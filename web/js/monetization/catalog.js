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

  const catalog = { MONETIZATION_CONFIG, COSMETIC_CATALOG };
  if (typeof module !== 'undefined' && module.exports) module.exports = catalog;
  else root.ChessNovaCatalog = catalog;
})(typeof window !== 'undefined' ? window : globalThis);
