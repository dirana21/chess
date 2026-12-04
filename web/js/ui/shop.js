function createShop({ match, toggleGameMenu, showToast, showAppConfirm }) {
  function applyMonetizationBoardAndPieces() {
    const mon = window.monetization;
    const boardTheme = mon ? mon.resolveBoardTheme(match.gameVariant) : (match.gameVariant === 'cards' ? 'arcane' : 'classic');
    const pieceTheme = mon ? mon.resolvePieceTheme(match.gameVariant) : (match.gameVariant === 'cards' ? 'arcane' : 'classic');

    if (typeof window !== 'undefined') {
      window.activePieceTheme = pieceTheme;
    }

    const boardSec = document.querySelector('.game-board-section');
    if (boardSec) {
      boardSec.classList.toggle('cards-mode', match.gameVariant === 'cards');
      boardSec.classList.toggle('classic-mode', match.gameVariant !== 'cards');
      boardSec.classList.remove('theme-arcane', 'theme-classic', 'theme-emerald', 'theme-frost', 'theme-crimson');
      if (boardTheme && boardTheme !== 'auto') {
        boardSec.classList.add(`theme-${boardTheme}`);
      }
    }
  }

  function refreshMonetizationUI() {
    const mon = window.monetization;
    if (!mon) return;
    const coins = mon.getCoins();
    const vip = mon.isAdFree();

    const lobbyCoinsEl = document.getElementById('lobby-coins-balance');
    const shopCoinsEl = document.getElementById('shop-coins-balance');
    const lobbyVipPill = document.getElementById('lobby-vip-pill');
    const lobbyBanner = document.getElementById('lobby-ad-banner');
    const slotsEl = document.getElementById('shop-deck-slots-val');

    if (lobbyCoinsEl) lobbyCoinsEl.textContent = coins;
    if (shopCoinsEl) shopCoinsEl.textContent = coins;
    if (lobbyVipPill) lobbyVipPill.classList.toggle('hidden', !vip);
    if (lobbyBanner) lobbyBanner.classList.toggle('hidden', vip);
    if (slotsEl) slotsEl.textContent = vip ? '∞ (VIP)' : mon.getCustomDeckLimit();
  }


  // ==========================================================================
  // Monetization UI, Skins Shop, Web Ad Simulator & Bot Mulligan
  // ==========================================================================
  const modalShop = document.getElementById('modal-shop');
  const modalAdSim = document.getElementById('modal-ad-simulator');

  function setupWebAdSimulator() {
    if (!window.monetization || !modalAdSim) return;
    window.monetization.setWebAdModalHandler((opts) => {
      return new Promise((resolve) => {
        const badgeEl = document.getElementById('ad-sim-badge');
        const titleEl = document.getElementById('ad-sim-title');
        const descEl = document.getElementById('ad-sim-desc');
        const timerEl = document.getElementById('ad-sim-timer');
        const fillEl = document.getElementById('ad-sim-progress-fill');
        const actionBtn = document.getElementById('btn-ad-sim-action');

        const isRewarded = opts.type === 'rewarded';
        const totalSec = Math.max(1, Number(opts.durationSec) || 4);
        let remaining = totalSec;

        if (badgeEl) badgeEl.textContent = isRewarded ? 'ADMOB REWARDED VIDEO PREVIEW' : 'ADMOB INTERSTITIAL PREVIEW';
        if (titleEl) titleEl.textContent = opts.title || 'Реклама';
        if (descEl) descEl.textContent = opts.rewardText || '';
        if (fillEl) fillEl.style.width = '0%';
        if (actionBtn) {
          actionBtn.className = 'btn btn-outline btn-block';
          actionBtn.textContent = isRewarded ? 'Пропустить (без награды)' : `Подождите (${remaining}с)...`;
          actionBtn.disabled = !isRewarded;
        }
        if (timerEl) timerEl.textContent = `Осталось: ${remaining} сек`;
        modalAdSim.classList.remove('hidden');

        let settled = false;
        const cleanup = (rewardedOk) => {
          if (settled) return;
          settled = true;
          clearInterval(iv);
          modalAdSim.classList.add('hidden');
          resolve(rewardedOk);
        };

        if (actionBtn) {
          actionBtn.onclick = () => {
            cleanup(remaining <= 0 || !isRewarded);
          };
        }

        const startedAt = Date.now();
        const iv = setInterval(() => {
          const elapsed = (Date.now() - startedAt) / 1000;
          const pct = Math.min(100, Math.round((elapsed / totalSec) * 100));
          remaining = Math.max(0, Math.ceil(totalSec - elapsed));
          if (fillEl) fillEl.style.width = `${pct}%`;
          if (remaining > 0) {
            if (timerEl) timerEl.textContent = `Осталось: ${remaining} сек`;
          } else {
            clearInterval(iv);
            if (timerEl) timerEl.textContent = isRewarded ? '✅ Награда готова!' : '✅ Можно продолжить';
            if (actionBtn) {
              actionBtn.disabled = false;
              actionBtn.className = 'btn btn-primary btn-block';
              actionBtn.textContent = isRewarded ? '🎁 Забрать награду' : 'Продолжить';
            }
          }
        }, 200);
      });
    });
  }

  function renderShopGrid(containerId, kind) {
    const container = document.getElementById(containerId);
    const mon = window.monetization;
    const catalog = window.COSMETIC_CATALOG || [];
    if (!container || !mon) return;

    const items = catalog.filter(i => i.kind === kind);
    const selectedId = kind === 'board' ? mon.state.selectedBoardSkin : mon.state.selectedPieceSkin;
    container.innerHTML = '';

    items.forEach(item => {
      const owned = mon.hasSkin(item.id);
      const isSelected = selectedId === item.id;
      const card = document.createElement('div');
      card.className = `shop-skin-card ${isSelected ? 'selected' : ''}`;

      let actionsHtml = '';
      if (owned) {
        actionsHtml = isSelected
          ? `<button class="shop-btn-mini equipped" disabled>✅ Выбрано</button>`
          : `<button class="shop-btn-mini equip-btn" data-action="select" data-skin="${item.id}">Применить</button>`;
      } else {
        const prog = mon.getSkinProgress(item.id);
        actionsHtml = `
          <button class="shop-btn-mini coin-buy" data-action="buy" data-skin="${item.id}">🪙 ${item.priceCoins}</button>
          <button class="shop-btn-mini ad-buy" data-action="ad" data-skin="${item.id}">🎬 ${prog}/${item.adsRequired}</button>
        `;
      }

      card.innerHTML = `
        <div class="shop-skin-top">
          <span class="shop-skin-icon">${item.icon}</span>
          <span class="shop-skin-name">${item.name}</span>
        </div>
        <div class="shop-skin-desc">${item.desc}</div>
        <div class="shop-skin-actions">${actionsHtml}</div>
      `;
      container.appendChild(card);
    });
  }

  function renderShopModal() {
    const mon = window.monetization;
    if (!mon) return;
    refreshMonetizationUI();
    const btnBuyVip = document.getElementById('btn-buy-vip');
    const vipPrice = document.getElementById('shop-vip-price');
    if (vipPrice) vipPrice.textContent = window.ChessNovaBilling.isNative()
      ? (vipOffer?.price || 'Google Play')
      : 'Тестовый режим';
    if (btnBuyVip) {
      if (mon.isAdFree()) {
        btnBuyVip.textContent = '✅ VIP Активен';
        btnBuyVip.disabled = true;
      } else {
        btnBuyVip.textContent = '👑 Купить VIP';
        btnBuyVip.disabled = window.ChessNovaBilling.isNative() && !vipOffer?.available;
      }
    }
    renderShopGrid('shop-pieces-grid', 'pieces');
    renderShopGrid('shop-boards-grid', 'board');
  }

  let vipOffer;
  async function openShopModal() {
    if (!modalShop) return;
    toggleGameMenu(true);
    renderShopModal();
    modalShop.classList.remove('hidden');
    try {
      vipOffer = await window.monetization.getVipOffer();
      renderShopModal();
    } catch {}
  }

  const btnOpenShop = document.getElementById('btn-open-shop');
  const btnCloseShop = document.getElementById('btn-close-shop');
  const menuItemShop = document.getElementById('menu-item-shop');
  const btnBannerRemoveAds = document.getElementById('btn-banner-remove-ads');
  const btnWatchAdCoins = document.getElementById('btn-watch-ad-coins');
  const btnShopWatchAdCoins = document.getElementById('btn-shop-watch-ad-coins');
  const btnBuyVip = document.getElementById('btn-buy-vip');
  const btnRestoreVip = document.getElementById('btn-restore-vip');
  if (btnRestoreVip && window.ChessNovaBilling.isNative()) {
    btnRestoreVip.classList.remove('hidden');
    btnRestoreVip.addEventListener('click', async () => {
      const status = await window.monetization.restorePurchases();
      renderShopModal();
      const message = {
        purchased: 'VIP восстановлен.',
        pending: 'Оплата ещё обрабатывается.',
        none: 'На этом аккаунте нет покупки VIP.'
      };
      showToast(message[status] || 'Google Play временно недоступен.');
    });
  }
  const btnUnlockSlotCoins = document.getElementById('btn-unlock-slot-coins');
  const btnUnlockSlotAd = document.getElementById('btn-unlock-slot-ad');
  const btnDoubleRewardAd = document.getElementById('btn-double-reward-ad');
  const btnBotMulligan = document.getElementById('btn-bot-mulligan');

  if (btnOpenShop) btnOpenShop.addEventListener('click', openShopModal);
  if (btnBannerRemoveAds) btnBannerRemoveAds.addEventListener('click', openShopModal);
  if (menuItemShop) menuItemShop.addEventListener('click', openShopModal);
  if (btnCloseShop) btnCloseShop.addEventListener('click', () => modalShop?.classList.add('hidden'));

  if (modalShop) {
    modalShop.addEventListener('click', async (e) => {
      if (e.target === modalShop) {
        modalShop.classList.add('hidden');
        return;
      }
      const btn = e.target.closest('[data-action][data-skin]');
      if (!btn || !window.monetization) return;
      const action = btn.getAttribute('data-action');
      const skinId = btn.getAttribute('data-skin');
      if (action === 'select') {
        window.monetization.selectSkin(skinId);
        applyMonetizationBoardAndPieces();
        if (match.boardUI) match.boardUI.render();
        renderShopModal();
        showToast('✨ Оформление применено!');
      } else if (action === 'buy') {
        const res = window.monetization.buySkinWithCoins(skinId);
        if (!res.ok) {
          showToast(res.error);
        } else {
          applyMonetizationBoardAndPieces();
          if (match.boardUI) match.boardUI.render();
          renderShopModal();
          showToast(`🎉 Открыто и применено: ${res.unlocked.name}!`);
        }
      } else if (action === 'ad') {
        const adRes = await window.monetization.showRewardedAd('Открыть скин за просмотр рекламы');
        if (!adRes.rewarded) {
          showToast('Просмотр рекламы прерван — прогресс не засчитан');
          return;
        }
        const progRes = window.monetization.unlockSkinWithAdProgress(skinId);
        applyMonetizationBoardAndPieces();
        if (match.boardUI) match.boardUI.render();
        renderShopModal();
        showToast(progRes.unlocked
          ? `🎉 Скин «${progRes.item.name}» разблокирован!`
          : `🎬 Прогресс: ${progRes.progress}/${progRes.required} просмотров!`);
      }
    });
  }

  async function handleWatchAdForCoins() {
    if (!window.monetization) return;
    const rewardCoins = window.MONETIZATION_CONFIG?.rules?.rewardCoinsPerAd || 60;
    const adRes = await window.monetization.showRewardedAd(`+${rewardCoins} монет за просмотр`);
    if (!adRes.rewarded) {
      showToast('Реклама закрыта до конца — монеты не начислены');
      return;
    }
    window.monetization.addCoins(rewardCoins, 'rewarded_ad');
    refreshMonetizationUI();
    renderShopModal();
    showToast(`🪙 Получено +${rewardCoins} монет!`);
  }

  if (btnWatchAdCoins) btnWatchAdCoins.addEventListener('click', handleWatchAdForCoins);
  if (btnShopWatchAdCoins) btnShopWatchAdCoins.addEventListener('click', handleWatchAdForCoins);

  if (btnBuyVip) {
    btnBuyVip.addEventListener('click', async () => {
      if (!window.monetization) return;
      btnBuyVip.disabled = true;
      const res = await window.monetization.purchaseRemoveAds();
      renderShopModal();
      if (res.ok) {
        renderShopModal();
        showToast('👑 VIP активирован! Вся реклама отключена, все скины открыты!');
        return;
      }
      if (res.needsStoreBuild) {
        const testActivate = await showAppConfirm(
          'Google Play Billing (Превью)',
          'В браузере/debug-сборке оплата Google Play эмулируется. Протестировать VIP-статус прямо сейчас?',
          '👑 Включить VIP-тест',
          false
        );
        if (testActivate) {
          window.monetization.activateVipPreview();
          applyMonetizationBoardAndPieces();
          if (match.boardUI) match.boardUI.render();
          renderShopModal();
          showToast('👑 Тестовый VIP активирован!');
        }
      } else if (!res.cancelled) {
        showToast(res.error || 'Не удалось завершить покупку');
      }
    });
  }

  if (btnUnlockSlotCoins) {
    btnUnlockSlotCoins.addEventListener('click', () => {
      if (!window.monetization) return;
      const res = window.monetization.unlockDeckSlotWithCoins();
      if (!res.ok) showToast(res.error);
      else {
        renderShopModal();
        showToast(`📚 +1 слот колоды открыт! Всего доступно: ${res.newLimit}`);
      }
    });
  }

  if (btnUnlockSlotAd) {
    btnUnlockSlotAd.addEventListener('click', async () => {
      if (!window.monetization) return;
      const adRes = await window.monetization.showRewardedAd('+1 слот авторской колоды');
      if (!adRes.rewarded) {
        showToast('Просмотр рекламы отменён');
        return;
      }
      const res = window.monetization.unlockDeckSlotWithAdReward();
      renderShopModal();
      showToast(res.ok ? `📚 Открыт +1 слот колоды! Лимит: ${res.newLimit}` : 'Достигнут максимум слотов');
    });
  }

  return { applyMonetizationBoardAndPieces, refreshMonetizationUI, setupWebAdSimulator, btnDoubleRewardAd, btnBotMulligan };
}
