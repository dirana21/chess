function createDeckBuilder({ gameVariantSelect, screenGame, showToast, screenLobby, switchScreen, showAppConfirm, refreshMonetizationUI, showAppPrompt }) {
  // --- Deck Builder & Presets System ---
  const btnOpenDeckBuilderHeader = document.getElementById('btn-open-deckbuilder-header');
  const btnOpenDeckBuilderLobby = document.getElementById('btn-open-deckbuilder-lobby');
  const lobbyDeckBanner = document.getElementById('lobby-deck-banner');
  const lobbyActiveDeckName = document.getElementById('lobby-active-deck-name');
  const lobbyActiveDeckBadge = document.getElementById('lobby-active-deck-badge');
  const screenDeckBuilder = document.getElementById('screen-deck-builder');
  const modalDeckBuilder = screenDeckBuilder; // backward compatibility
  const btnCloseDeckBuilder = document.getElementById('btn-close-deckbuilder');
  const btnApplyAndCloseDeck = document.getElementById('btn-apply-and-close-deck');
  const btnHsBackLobby = document.getElementById('btn-hs-back-lobby');
  const btnHsPrevPage = document.getElementById('btn-hs-prev-page');
  const btnHsNextPage = document.getElementById('btn-hs-next-page');
  const btnHsPrevFooter = document.getElementById('btn-hs-prev-footer');
  const btnHsNextFooter = document.getElementById('btn-hs-next-footer');
  const hsPageIndicator = document.getElementById('hs-page-indicator');
  const btnClearSearch = document.getElementById('btn-clear-search');
  const hsTrayDeckTitle = document.getElementById('hs-tray-deck-title');
  const hsActiveBadge = document.getElementById('hs-active-badge');
  const presetsTabsContainer = document.getElementById('presets-tabs-container');
  const btnHsDeckSelect = document.getElementById('btn-hs-deck-select');
  const hsDeckDropdownMenu = document.getElementById('hs-deck-dropdown-menu');
  const hsSelectDeckIcon = document.getElementById('hs-select-deck-icon');
  const hsSelectDeckName = document.getElementById('hs-select-deck-name');
  const hsSelectDeckCount = document.getElementById('hs-select-deck-count');
  const btnCreateNewDeck = document.getElementById('btn-create-new-deck');
  const btnRenameDeck = document.getElementById('btn-rename-deck');
  const deckNameInput = document.getElementById('deck-name-input');
  const btnSaveDeckName = document.getElementById('btn-save-deck-name');
  const btnSetActiveDeck = document.getElementById('btn-set-active-deck');
  const btnDuplicateDeck = document.getElementById('btn-duplicate-deck');
  const btnDeleteDeck = document.getElementById('btn-delete-deck');
  const dbSearchInput = document.getElementById('db-search-input');
  const dbCategoryChips = document.querySelectorAll('#screen-deck-builder .db-chip[data-cat], #db-category-chips .db-chip[data-cat]');
  const dbManaChips = document.querySelectorAll('#screen-deck-builder .db-chip[data-mana], #db-mana-chips .db-chip[data-mana]');
  const dbCardsGrid = document.getElementById('db-cards-grid');
  const dbDeckCardCounter = document.getElementById('db-deck-card-counter');
  const dbDeckProgressFill = document.getElementById('db-deck-progress-fill');
  const dbDeckStatusText = document.getElementById('db-deck-status-text');
  const dbAvgMana = document.getElementById('db-avg-mana');
  const dbManaCurveBars = document.getElementById('db-mana-curve-bars');
  const dbSchoolsSummary = document.getElementById('db-schools-summary');
  const dbCurrentDeckCards = document.getElementById('db-current-deck-cards');
  const hsFloatingPreview = document.getElementById('hs-floating-preview');
  const btnAutofillDeck = document.getElementById('btn-autofill-deck');
  const btnClearDeck = document.getElementById('btn-clear-deck');
  const modalCardInspector = document.getElementById('modal-card-inspector');
  const btnCloseCardInspector = document.getElementById('btn-close-card-inspector');
  const cardInspectorContent = document.getElementById('card-inspector-content');

  let currentEditingDeckId = null;
  let currentCatalogCategory = 'all';
  let currentCatalogMana = 'all';
  let currentCatalogSearch = '';
  let currentDeckBuilderPage = 1;
  let previousScreenBeforeDeckBuilder = null;

  function updateLobbyDeckBanner() {
    try {
      if (!lobbyDeckBanner) return;
      if (gameVariantSelect && gameVariantSelect.value === 'classic') {
        lobbyDeckBanner.classList.add('hidden');
        return;
      }
      lobbyDeckBanner.classList.remove('hidden');
      if (typeof window.DeckStorage !== 'undefined') {
        const activeDeck = window.DeckStorage.getActiveDeck();
        if (activeDeck) {
          if (lobbyActiveDeckName) lobbyActiveDeckName.textContent = activeDeck.name || 'Моя колода';
          if (lobbyActiveDeckBadge) {
            const count = (activeDeck.cards && activeDeck.cards.length) || 0;
            lobbyActiveDeckBadge.textContent = `${count} / 30 карт`;
            lobbyActiveDeckBadge.style.color = count === 30 ? '#4ade80' : '#fbbf24';
          }
        }
      }
    } catch (err) {
      console.warn('updateLobbyDeckBanner safe guard:', err);
    }
  }

  function openDeckBuilderModal(presetId = null) {
    if (typeof window.DeckStorage === 'undefined' || !screenDeckBuilder) return;

    if (screenGame && !screenGame.classList.contains('hidden')) {
      showToast('⚠️ Настройка колоды доступна только в главном меню!');
      return;
    }
    previousScreenBeforeDeckBuilder = screenLobby;

    const all = window.DeckStorage.getAllDecks();
    const activeId = window.DeckStorage.getActiveDeckId();
    const targetId = presetId || currentEditingDeckId || activeId;
    const found = all.find(d => d.id === targetId);
    currentEditingDeckId = found ? found.id : (all[0] ? all[0].id : 'preset_balanced');

    currentDeckBuilderPage = 1;

    // Reset mobile switcher to catalog
    const btnMobCat = document.getElementById('btn-mob-catalog');
    const btnMobRos = document.getElementById('btn-mob-roster');
    const catSec = document.querySelector('.db-catalog-section');
    const sideSec = document.querySelector('.db-deck-sidebar');
    if (btnMobCat && btnMobRos) {
      btnMobCat.classList.add('active');
      btnMobRos.classList.remove('active');
    }
    if (catSec && sideSec && window.innerWidth <= 800) {
      catSec.classList.remove('mobile-hidden');
      sideSec.classList.add('mobile-hidden');
    } else if (catSec && sideSec) {
      catSec.classList.remove('mobile-hidden');
      sideSec.classList.remove('mobile-hidden');
    }

    switchScreen(screenDeckBuilder);
    renderDeckBuilder();
  }

  function closeDeckBuilderModal() {
    try {
      updateLobbyDeckBanner();
    } catch (err) {
      console.warn('closeDeckBuilderModal safe guard:', err);
    }
    // Always cleanly return to the Lobby menu
    switchScreen(screenLobby);
  }

  function getCurrentEditingDeck() {
    if (typeof window.DeckStorage === 'undefined') return null;
    const all = window.DeckStorage.getAllDecks();
    let deck = all.find(d => d.id === currentEditingDeckId);
    if (!deck) {
      deck = all[0];
      currentEditingDeckId = deck.id;
    }
    return deck;
  }

  function renderDeckBuilder() {
    const deck = getCurrentEditingDeck();
    if (!deck) return;

    renderDeckToolbar(deck);
    renderCatalogCards(deck);
    renderCurrentDeckRoster(deck);
  }

  function populateDeckDropdown() {
    if (!hsDeckDropdownMenu || typeof window.DeckStorage === 'undefined') return;
    hsDeckDropdownMenu.innerHTML = '';

    const all = window.DeckStorage.getAllDecks();
    const activeCombatId = window.DeckStorage.getActiveDeckId();
    const currentDeck = getCurrentEditingDeck();

    // Mobile Drawer Header (when screen <= 800px)
    if (window.innerWidth <= 800) {
      const mobHeader = document.createElement('div');
      mobHeader.className = 'hs-dd-mobile-header';
      mobHeader.innerHTML = `
        <div class="hs-dd-drawer-handle"></div>
        <div class="hs-dd-drawer-title-row">
          <span class="hs-dd-drawer-title">Выбор колоды</span>
          <button class="hs-dd-drawer-close" title="Закрыть">✕</button>
        </div>
      `;
      const btnClose = mobHeader.querySelector('.hs-dd-drawer-close');
      if (btnClose) {
        btnClose.addEventListener('click', (e) => {
          e.stopPropagation();
          hsDeckDropdownMenu.classList.add('hidden');
        });
      }
      hsDeckDropdownMenu.appendChild(mobHeader);
    }

    const presets = all.filter(d => d.isDefault);
    const custom = all.filter(d => !d.isDefault);

    // 1. Presets Header
    const presetHead = document.createElement('div');
    presetHead.className = 'hs-dd-header';
    presetHead.textContent = 'Готовые пресеты';
    hsDeckDropdownMenu.appendChild(presetHead);

    presets.forEach(d => {
      const item = document.createElement('button');
      const isEditing = d.id === currentEditingDeckId;
      const isCombat = d.id === activeCombatId;
      item.className = `hs-dd-item ${isEditing ? 'active' : ''} ${isCombat ? 'is-combat' : ''}`;
      const count = (d.cards && d.cards.length) || 0;
      const cleanName = (d.icon && d.name.startsWith(d.icon)) ? d.name.substring(d.icon.length).trim() : d.name;
      item.innerHTML = `
        <span class="hs-dd-left">${d.icon || '⚖️'} ${cleanName}</span>
        <span class="hs-dd-badge">${count}/30 ${isCombat ? '⭐' : ''}</span>
      `;
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        currentEditingDeckId = d.id;
        hsDeckDropdownMenu.classList.add('hidden');
        renderDeckBuilder();
      });
      hsDeckDropdownMenu.appendChild(item);
    });

    // 2. Custom Decks Header
    const customHead = document.createElement('div');
    customHead.className = 'hs-dd-header';
    customHead.textContent = 'Мои колоды';
    hsDeckDropdownMenu.appendChild(customHead);

    if (custom.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'hs-dd-empty';
      empty.textContent = 'Нет созданных колод. Нажмите «➕ Новая», чтобы создать.';
      hsDeckDropdownMenu.appendChild(empty);
    } else {
      custom.forEach(d => {
        const item = document.createElement('button');
        const isEditing = d.id === currentEditingDeckId;
        const isCombat = d.id === activeCombatId;
        item.className = `hs-dd-item ${isEditing ? 'active' : ''} ${isCombat ? 'is-combat' : ''}`;
        const count = (d.cards && d.cards.length) || 0;
        const cleanName = (d.icon && d.name.startsWith(d.icon)) ? d.name.substring(d.icon.length).trim() : d.name;
        item.innerHTML = `
          <span class="hs-dd-left">${d.icon || '🎴'} ${cleanName}</span>
          <span class="hs-dd-badge">${count}/30 ${isCombat ? '⭐' : ''}</span>
        `;
        item.addEventListener('click', (e) => {
          e.stopPropagation();
          currentEditingDeckId = d.id;
          hsDeckDropdownMenu.classList.add('hidden');
          renderDeckBuilder();
        });
        hsDeckDropdownMenu.appendChild(item);
      });
    }

    // Mobile Drawer Footer Actions (New Deck, Rename, Delete)
    if (window.innerWidth <= 800) {
      const drawerActions = document.createElement('div');
      drawerActions.className = 'hs-dd-drawer-actions';
      const cleanCurrentName = (currentDeck && currentDeck.icon && currentDeck.name.startsWith(currentDeck.icon)) ? currentDeck.name.substring(currentDeck.icon.length).trim() : (currentDeck ? currentDeck.name : '');
      drawerActions.innerHTML = `
        <button id="btn-drawer-new-deck" class="hs-drawer-action-btn">➕ Создать новую колоду</button>
        ${(currentDeck && !currentDeck.isDefault) ? `
          <div class="hs-drawer-sub-actions">
            <button id="btn-drawer-rename" class="hs-drawer-sub-btn">✏️ Переименовать «${cleanCurrentName}»</button>
            <button id="btn-drawer-delete" class="hs-drawer-sub-btn danger">🗑️ Удалить</button>
          </div>
        ` : ''}
      `;
      const btnDrawerNew = drawerActions.querySelector('#btn-drawer-new-deck');
      const btnDrawerRename = drawerActions.querySelector('#btn-drawer-rename');
      const btnDrawerDelete = drawerActions.querySelector('#btn-drawer-delete');

      if (btnDrawerNew && btnCreateNewDeck) {
        btnDrawerNew.addEventListener('click', (e) => {
          e.stopPropagation();
          hsDeckDropdownMenu.classList.add('hidden');
          btnCreateNewDeck.click();
        });
      }
      if (btnDrawerRename && btnRenameDeck) {
        btnDrawerRename.addEventListener('click', (e) => {
          e.stopPropagation();
          hsDeckDropdownMenu.classList.add('hidden');
          btnRenameDeck.click();
        });
      }
      if (btnDrawerDelete && btnDeleteDeck) {
        btnDrawerDelete.addEventListener('click', (e) => {
          e.stopPropagation();
          hsDeckDropdownMenu.classList.add('hidden');
          btnDeleteDeck.click();
        });
      }

      hsDeckDropdownMenu.appendChild(drawerActions);
    }
  }

  function renderDeckToolbar(deck) {
    const cleanName = (deck.icon && deck.name.startsWith(deck.icon)) ? deck.name.substring(deck.icon.length).trim() : deck.name;
    if (hsSelectDeckIcon) hsSelectDeckIcon.textContent = deck.icon || '🎴';
    if (hsSelectDeckName) hsSelectDeckName.textContent = cleanName;
    if (hsSelectDeckCount) {
      const count = (deck.cards && deck.cards.length) || 0;
      hsSelectDeckCount.textContent = `(${count}/30)`;
      hsSelectDeckCount.style.color = count === 30 ? '#4ade80' : (count > 30 ? '#f87171' : '#fbbf24');
    }

    if (deckNameInput) {
      deckNameInput.value = deck.name;
      deckNameInput.disabled = !!deck.isDefault;
    }
    if (btnSaveDeckName) {
      btnSaveDeckName.style.display = deck.isDefault ? 'none' : 'inline-flex';
    }

    if (btnSetActiveDeck && typeof window.DeckStorage !== 'undefined') {
      const activeId = window.DeckStorage.getActiveDeckId();
      const isCombat = deck.id === activeId;
      btnSetActiveDeck.classList.toggle('is-active', isCombat);
      const label = btnSetActiveDeck.querySelector('.btn-tool-label');
      if (label) {
        label.textContent = isCombat ? 'Боевая' : 'В бой';
      } else {
        btnSetActiveDeck.innerHTML = isCombat ? '<span class="btn-tool-icon">⭐</span> <span class="btn-tool-label">Боевая</span>' : '<span class="btn-tool-icon">⭐</span> <span class="btn-tool-label">В бой</span>';
      }
    }

    if (btnRenameDeck) {
      btnRenameDeck.style.display = deck.isDefault ? 'none' : 'inline-flex';
    }

    if (btnDeleteDeck) {
      btnDeleteDeck.style.display = deck.isDefault ? 'none' : 'inline-flex';
    }
  }

  function getCardsPerPage() {
    if (window.innerWidth <= 800) return 4;
    if (window.innerWidth <= 1150) return 6;
    return 8;
  }

  function getFilteredCatalogCards() {
    const cards = (typeof CARDS_DATABASE !== 'undefined') ? CARDS_DATABASE : [];
    return cards.filter(card => {
      if (currentCatalogCategory !== 'all' && card.category !== currentCatalogCategory) return false;
      if (currentCatalogMana !== 'all') {
        const cost = card.manaCost || 1;
        if (currentCatalogMana === '5+') {
          if (cost < 5) return false;
        } else if (cost !== parseInt(currentCatalogMana, 10)) {
          return false;
        }
      }
      if (currentCatalogSearch) {
        const catData = (typeof CARD_CATEGORIES !== 'undefined' && CARD_CATEGORIES[card.category]) || { name: '' };
        const text = `${card.name} ${card.description} ${card.tip || ''} ${card.type} ${catData.name}`.toLowerCase();
        if (!text.includes(currentCatalogSearch)) return false;
      }
      return true;
    });
  }

  function turnDeckBuilderPage(delta) {
    const deck = getCurrentEditingDeck();
    if (!deck) return;
    const filtered = getFilteredCatalogCards();
    const cardsPerPage = getCardsPerPage();
    const totalPages = Math.max(1, Math.ceil(filtered.length / cardsPerPage));
    const targetPage = currentDeckBuilderPage + delta;
    if (targetPage >= 1 && targetPage <= totalPages && targetPage !== currentDeckBuilderPage) {
      currentDeckBuilderPage = targetPage;
      renderCatalogCards(deck);
    }
  }

  function showFloatingPreview(card, targetEl) {
    if (!hsFloatingPreview || window.innerWidth <= 800) return;
    const catData = (typeof CARD_CATEGORIES !== 'undefined' && CARD_CATEGORIES[card.category]) || { name: 'Магия', icon: '✨', color: '#818cf8' };
    const rarityData = (typeof CARD_RARITIES !== 'undefined' && CARD_RARITIES[card.rarity]) || { name: card.rarity, color: '#38bdf8' };

    hsFloatingPreview.innerHTML = `
      <div class="hs-preview-inner">
        <div class="hs-preview-header">
          <span class="hs-preview-mana">💎 ${card.manaCost || 1} Мана</span>
          <span class="hs-preview-rarity" style="color: ${rarityData.color};">${rarityData.name}</span>
        </div>
        <div class="hs-preview-hero">
          <span class="hs-preview-icon">${card.icon}</span>
          <div>
            <div class="hs-preview-title">${card.name}</div>
            <div style="font-size: 0.68rem; color: ${catData.color};">${catData.icon} ${catData.name}</div>
          </div>
        </div>
        <div class="hs-preview-desc">${card.description}</div>
        ${card.duration ? `<div style="font-size: 0.7rem; color: #fde047; font-weight: 700;">⏳ Длительность: ${card.duration} хода</div>` : ''}
        ${card.tip ? `<div class="hs-preview-tip">💡 <strong>Совет:</strong> ${card.tip}</div>` : ''}
      </div>
    `;

    const rect = targetEl.getBoundingClientRect();
    const previewWidth = 240;
    const left = Math.max(10, rect.left - previewWidth - 12);
    let top = rect.top - 20;
    if (top + 280 > window.innerHeight) {
      top = Math.max(10, window.innerHeight - 290);
    }
    if (top < 10) top = 10;

    hsFloatingPreview.style.left = `${left}px`;
    hsFloatingPreview.style.top = `${top}px`;
    hsFloatingPreview.classList.remove('hidden');
  }

  function hideFloatingPreview() {
    if (hsFloatingPreview) {
      hsFloatingPreview.classList.add('hidden');
    }
  }

  function renderCatalogCards(deck) {
    if (!dbCardsGrid) return;
    dbCardsGrid.innerHTML = '';

    const deckCardIds = (deck && deck.cards) ? deck.cards : [];
    const copyCounts = {};
    deckCardIds.forEach(id => {
      copyCounts[id] = (copyCounts[id] || 0) + 1;
    });

    const filtered = getFilteredCatalogCards();

    // Toggle clear search button visibility
    if (btnClearSearch) {
      btnClearSearch.classList.toggle('hidden', !currentCatalogSearch);
    }

    const cardsPerPage = getCardsPerPage();
    const totalPages = Math.max(1, Math.ceil(filtered.length / cardsPerPage));
    if (currentDeckBuilderPage > totalPages) currentDeckBuilderPage = totalPages;
    if (currentDeckBuilderPage < 1) currentDeckBuilderPage = 1;

    // Update pagination controls
    if (hsPageIndicator) {
      hsPageIndicator.textContent = `${currentDeckBuilderPage} / ${totalPages}`;
    }
    const isFirstPage = currentDeckBuilderPage <= 1;
    const isLastPage = currentDeckBuilderPage >= totalPages;

    if (btnHsPrevPage) btnHsPrevPage.disabled = isFirstPage;
    if (btnHsNextPage) btnHsNextPage.disabled = isLastPage;
    if (btnHsPrevFooter) btnHsPrevFooter.disabled = isFirstPage;
    if (btnHsNextFooter) btnHsNextFooter.disabled = isLastPage;

    if (filtered.length === 0) {
      dbCardsGrid.innerHTML = `
        <div style="grid-column: 1 / -1; grid-row: 1 / -1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 2.5rem; color: #94a3b8;">
          <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">🔍</div>
          <div style="font-size: 1.15rem; font-weight: 800; color: #fff;">Карты по запросу не найдены</div>
          <div style="font-size: 0.8rem; margin-top: 0.35rem; color: #94a3b8;">Попробуйте выбрать другую категорию или очистить фильтр</div>
        </div>
      `;
      return;
    }

    const startIndex = (currentDeckBuilderPage - 1) * cardsPerPage;
    const pageCards = filtered.slice(startIndex, startIndex + cardsPerPage);

    pageCards.forEach(card => {
      const count = copyCounts[card.id] || 0;
      const maxCopies = card.rarity === 'LEGENDARY' ? 1 : 2;
      const isMax = count >= maxCopies;
      const rarityData = (typeof CARD_RARITIES !== 'undefined' && CARD_RARITIES[card.rarity]) || { name: card.rarity, color: '#60a5fa' };
      const catData = (typeof CARD_CATEGORIES !== 'undefined' && CARD_CATEGORIES[card.category]) || { name: 'Магия', icon: '✨', color: '#818cf8' };

      const tile = document.createElement('div');
      tile.className = `hs-card school-${card.category} rarity-${card.rarity.toLowerCase()} ${isMax ? 'is-ghosted' : ''}`;
      tile.setAttribute('data-card-id', card.id);
      tile.setAttribute('title', `${card.name}: ${card.description}\n(Клик — положить в колоду • Правый клик — осмотр)`);

      const durationHtml = card.duration ? `<span class="hs-card-duration-chip">⏳ ${card.duration}х</span>` : '';
      const legendaryDragon = card.rarity === 'LEGENDARY' ? `<span class="hs-card-legendary-dragon" title="Легендарная карта">🐉</span>` : '';
      const tipHtml = card.tip ? `<div class="hs-card-tip-text">💡 ${card.tip}</div>` : '';
      const inDeckBadge = isMax
        ? `<div class="hs-card-in-deck-badge">${count} / ${maxCopies}</div>`
        : (count > 0 ? `<div class="hs-card-copy-corner">${count}</div>` : '');

      tile.innerHTML = `
        <div class="hs-card-mana-gem">${card.manaCost || 1}</div>
        <button class="hs-card-inspect-btn" title="Осмотреть свойства (инфо)">👁️</button>
        <div class="hs-card-school-badge" title="${catData.name}">${catData.icon}</div>
        <div class="hs-card-art-frame">
          ${legendaryDragon}
          <div class="hs-card-art-icon">${card.icon}</div>
          ${durationHtml}
          <div class="hs-card-rarity-gem" style="background: ${rarityData.color || '#38bdf8'};"></div>
        </div>
        <div class="hs-card-name-banner">
          <span class="hs-card-name-text">${card.name}</span>
        </div>
        <div class="hs-card-textbox">
          <p class="hs-card-desc-text">${card.description}</p>
          ${tipHtml}
        </div>
        ${inDeckBadge}
      `;

      // Touch / Click Inspect Button
      const btnInspect = tile.querySelector('.hs-card-inspect-btn');
      if (btnInspect) {
        btnInspect.addEventListener('click', (e) => {
          e.stopPropagation();
          openCardInspector(card.id);
        });
      }

      // Pure click-to-add (Hearthstone style)
      tile.addEventListener('click', () => {
        const currentDeck = getCurrentEditingDeck();
        if (!currentDeck) return;
        const copies = (currentDeck.cards || []).filter(id => id === card.id).length;
        const max = card.rarity === 'LEGENDARY' ? 1 : 2;
        if (copies >= max) {
          tile.classList.remove('hs-card-shake');
          void tile.offsetWidth;
          tile.classList.add('hs-card-shake');
          showToast(card.rarity === 'LEGENDARY'
            ? `Легендарную карту «${card.name}» можно положить только 1 раз!`
            : `Карту «${card.name}» уже добавлено максимум (2/2)!`);
          return;
        }
        if (currentDeck.cards.length >= 30) {
          tile.classList.remove('hs-card-shake');
          void tile.offsetWidth;
          tile.classList.add('hs-card-shake');
          showToast('В колоде уже 30 карт! Кликните по полоске справа, чтобы убрать ненужную.');
          return;
        }
        addCardToCurrentDeck(card.id);
      });

      // Right-click to inspect
      tile.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        openCardInspector(card.id);
      });

      dbCardsGrid.appendChild(tile);
    });
  }

  function renderCurrentDeckRoster(deck) {
    if (!dbCurrentDeckCards || typeof window.DeckStorage === 'undefined') return;
    const stats = window.DeckStorage.getDeckStats(deck.cards, CARDS_DATABASE);

    // Update Tray title & active badge
    if (hsTrayDeckTitle) {
      hsTrayDeckTitle.textContent = deck.name;
    }
    const activeDeckId = window.DeckStorage.getActiveDeckId();
    if (hsActiveBadge) {
      hsActiveBadge.style.display = (deck.id === activeDeckId) ? 'inline-block' : 'none';
    }

    // Counter & Progress
    if (dbDeckCardCounter) {
      dbDeckCardCounter.textContent = `${stats.totalCards} / 30`;
      dbDeckCardCounter.className = `hs-tray-counter-val ${stats.totalCards === 30 ? 'complete' : ''}`;
    }
    const dbMobCounter = document.getElementById('db-mob-counter');
    if (dbMobCounter) {
      dbMobCounter.textContent = `${stats.totalCards}/30`;
    }
    if (dbDeckProgressFill) {
      const pct = Math.min(100, (stats.totalCards / 30) * 100);
      dbDeckProgressFill.style.width = `${pct}%`;
      dbDeckProgressFill.className = `hs-tray-progress-fill ${stats.totalCards === 30 ? 'complete' : ''}`;
    }
    if (dbDeckStatusText) {
      if (stats.totalCards === 30) {
        dbDeckStatusText.textContent = '✅ Колода готова к игре';
        dbDeckStatusText.style.color = '#4ade80';
      } else if (stats.totalCards < 30) {
        dbDeckStatusText.textContent = `⚠️ Добавьте ещё ${30 - stats.totalCards} карт(ы)`;
        dbDeckStatusText.style.color = '#fbbf24';
      } else {
        dbDeckStatusText.textContent = `⚠️ Лимит превышен! Удалите ${stats.totalCards - 30} карт(ы)`;
        dbDeckStatusText.style.color = '#f87171';
      }
    }

    if (dbAvgMana) dbAvgMana.textContent = stats.avgMana;

    // Mana Histogram Bars
    if (dbManaCurveBars) {
      dbManaCurveBars.innerHTML = '';
      const keys = ['1', '2', '3', '4', '5+'];
      let maxVal = 1;
      keys.forEach(k => {
        if (stats.countsByMana[k] > maxVal) maxVal = stats.countsByMana[k];
      });

      keys.forEach(k => {
        const val = stats.countsByMana[k] || 0;
        const heightPct = Math.max(10, Math.round((val / maxVal) * 100));

        const col = document.createElement('div');
        col.className = 'db-mana-bar-col';
        col.innerHTML = `
          <span class="db-mana-bar-val">${val}</span>
          <div class="db-mana-bar-fill" style="height: ${heightPct}%;"></div>
          <span class="db-mana-bar-label">${k}</span>
        `;
        dbManaCurveBars.appendChild(col);
      });
    }

    // Scrollable cards list (Authentic Hearthstone deck strips)
    dbCurrentDeckCards.innerHTML = '';
    if (deck.cards.length === 0) {
      dbCurrentDeckCards.innerHTML = `
        <div style="text-align: center; padding: 2.5rem 0.5rem; color: #94a3b8; font-size: 0.8rem;">
          Колода пуста.<br>Кликните по картам в книге слева, чтобы наполнить её!
        </div>
      `;
      return;
    }

    // Aggregate cards
    const dbMap = new Map(CARDS_DATABASE.map(c => [c.id, c]));
    const uniqueIds = Array.from(new Set(deck.cards));
    const sorted = uniqueIds.map(id => ({
      card: dbMap.get(id),
      count: stats.cardCopies[id] || 0
    })).filter(item => item.card);

    sorted.sort((a, b) => (a.card.manaCost - b.card.manaCost) || a.card.name.localeCompare(b.card.name));

    sorted.forEach(({ card, count }) => {
      const rarityData = (typeof CARD_RARITIES !== 'undefined' && CARD_RARITIES[card.rarity]) || { border: '#38bdf8' };
      const qtyBadge = (card.rarity === 'LEGENDARY') ? '★' : `${count}`;
      const row = document.createElement('div');
      row.className = 'hs-deck-strip';
      row.style.borderLeftColor = rarityData.border;
      row.setAttribute('data-card-id', card.id);
      row.setAttribute('title', `${card.name}: ${card.description} (Кликните, чтобы убрать)`);

      row.innerHTML = `
        <div class="hs-strip-left-tap" title="Нажмите, чтобы прочитать описание">
          <div class="hs-strip-mana-gem">${card.manaCost || 1}</div>
          <span class="hs-strip-icon">${card.icon}</span>
          <span class="hs-strip-name">${card.name}</span>
        </div>
        <div class="hs-strip-right-actions">
          <span class="hs-strip-qty-badge">${qtyBadge}</span>
          <button class="hs-strip-remove-btn" title="Убрать 1 шт.">✕</button>
        </div>
      `;

      const leftTap = row.querySelector('.hs-strip-left-tap');
      const removeBtn = row.querySelector('.hs-strip-remove-btn');

      // Tapping card info opens inspector on mobile & desktop
      if (leftTap) {
        leftTap.addEventListener('click', (e) => {
          e.stopPropagation();
          openCardInspector(card.id);
        });
      }

      // Tapping [X] removes 1 copy
      if (removeBtn) {
        removeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          removeCardFromCurrentDeck(card.id);
          hideFloatingPreview();
        });
      }

      // Clicking strip directly also removes 1 copy for fast deck editing
      row.addEventListener('click', (e) => {
        if (!leftTap || !leftTap.contains(e.target)) {
          removeCardFromCurrentDeck(card.id);
          hideFloatingPreview();
        }
      });

      // Desktop hover floating preview
      row.addEventListener('mouseenter', () => {
        showFloatingPreview(card, row);
      });

      row.addEventListener('mouseleave', () => {
        hideFloatingPreview();
      });

      dbCurrentDeckCards.appendChild(row);
    });
  }

  function openCardInspector(cardId) {
    const card = (typeof CARDS_DATABASE !== 'undefined') ? CARDS_DATABASE.find(c => c.id === cardId) : null;
    if (!card || !modalCardInspector || !cardInspectorContent) return;

    const deck = getCurrentEditingDeck();
    const count = deck ? (deck.cards || []).filter(id => id === card.id).length : 0;
    const maxCopies = card.rarity === 'LEGENDARY' ? 1 : 2;
    const isMax = count >= maxCopies;
    const rarityData = (typeof CARD_RARITIES !== 'undefined' && CARD_RARITIES[card.rarity]) || { name: card.rarity, color: '#60a5fa', border: '#38bdf8' };
    const catData = (typeof CARD_CATEGORIES !== 'undefined' && CARD_CATEGORIES[card.category]) || { name: 'Магия', icon: '✨', color: '#818cf8' };

    cardInspectorContent.innerHTML = `
      <div class="insp-header-row">
        <span class="insp-mana-badge">💎 ${card.manaCost || 1} Маны</span>
        <span class="insp-school-pill" style="color: ${catData.color}; border-color: ${catData.color}44;">
          ${catData.icon} ${catData.name}
        </span>
        <span class="insp-rarity-pill" style="background: ${rarityData.color}22; color: ${rarityData.color}; border: 1px solid ${rarityData.color}55;">
          ${rarityData.name}
        </span>
      </div>

      <div class="insp-hero-box">
        <div class="insp-icon" style="box-shadow: 0 0 20px ${catData.color}44;">${card.icon}</div>
        <div class="insp-title-box">
          <div class="insp-card-title">${card.name}</div>
          <div class="insp-card-type-label">
            ${card.type === 'decree' ? '📜 Указ (постоянный / с условием срабатывания)' : '✨ Заклинание (мгновенное действие)'}
          </div>
        </div>
      </div>

      <div class="insp-section">
        <div class="insp-section-title">Эффект и описание</div>
        <p class="insp-description-text">${card.description}</p>
        <div class="insp-mechanics-grid">
          <div class="insp-mech-item">
            <span class="insp-mech-label">⏳ Длительность</span>
            <span class="insp-mech-value">${card.duration ? `${card.duration} хода` : 'Мгновенно'}</span>
          </div>
          <div class="insp-mech-item">
            <span class="insp-mech-label">🎯 Выбор цели</span>
            <span class="insp-mech-value">${card.requiresTarget ? 'Да (фигура / клетка)' : 'Нет'}</span>
          </div>
          <div class="insp-mech-item">
            <span class="insp-mech-label">⚡ Срабатывание</span>
            <span class="insp-mech-value">${card.trigger || 'При розыгрыше'}</span>
          </div>
          <div class="insp-mech-item">
            <span class="insp-mech-label">⚠️ Штраф / Эффект</span>
            <span class="insp-mech-value">${card.penalty || 'Прямое действие'}</span>
          </div>
        </div>
      </div>

      ${card.tip ? `
        <div class="insp-tip-box">
          <span style="font-size: 1.1rem; line-height: 1;">💡</span>
          <div><strong>Стратегия:</strong> ${card.tip}</div>
        </div>
      ` : ''}

      <div class="insp-deck-status">
        <span>В текущей колоде:</span>
        <strong style="color: ${count > 0 ? (isMax ? '#fde047' : '#4ade80') : '#94a3b8'}; font-size: 0.95rem;">
          ${count} из ${maxCopies} шт. ${isMax ? '(максимум)' : ''}
        </strong>
      </div>

      <div class="insp-actions-row">
        <button id="btn-insp-minus" class="btn-insp-action btn-insp-minus" ${count === 0 ? 'disabled' : ''}>
          ➖ Убрать из колоды
        </button>
        <button id="btn-insp-plus" class="btn-insp-action btn-insp-plus" ${isMax ? 'disabled' : ''}>
          ➕ Добавить в колоду
        </button>
      </div>
      <button id="btn-insp-close-sheet" class="btn-insp-close-sheet">✕ Закрыть окно</button>
    `;

    const btnInspCloseSheet = document.getElementById('btn-insp-close-sheet');
    if (btnInspCloseSheet) {
      btnInspCloseSheet.addEventListener('click', closeCardInspector);
    }

    const btnInspMinus = document.getElementById('btn-insp-minus');
    const btnInspPlus = document.getElementById('btn-insp-plus');

    if (btnInspMinus) {
      btnInspMinus.addEventListener('click', () => {
        removeCardFromCurrentDeck(card.id);
        openCardInspector(card.id);
      });
    }

    if (btnInspPlus) {
      btnInspPlus.addEventListener('click', () => {
        addCardToCurrentDeck(card.id);
        openCardInspector(card.id);
      });
    }

    modalCardInspector.classList.remove('hidden');
  }

  function closeCardInspector() {
    if (modalCardInspector) {
      modalCardInspector.classList.add('hidden');
    }
  }

  function addCardToCurrentDeck(cardId) {
    const deck = getCurrentEditingDeck();
    if (!deck) return;

    if (deck.isDefault) {
      const cloned = window.DeckStorage.createDeck(`${deck.name} (Моя версия)`, deck.id);
      currentEditingDeckId = cloned.id;
      showToast(`📝 Создана копия «${cloned.name}» для настройки!`);
      addCardToCurrentDeck(cardId);
      return;
    }

    if (deck.cards.length >= 30) {
      showToast('В колоде уже 30 карт! Лимит достигнут. Удалите карту, чтобы добавить другую.');
      return;
    }

    const card = CARDS_DATABASE.find(c => c.id === cardId);
    if (!card) return;

    const currentCopies = deck.cards.filter(id => id === cardId).length;
    const maxCopies = card.rarity === 'LEGENDARY' ? 1 : 2;

    if (currentCopies >= maxCopies) {
      showToast(card.rarity === 'LEGENDARY'
        ? `Легендарную карту «${card.name}» можно взять только 1 раз!`
        : `Карту «${card.name}» можно добавить максимум 2 раза!`);
      return;
    }

    deck.cards.push(cardId);
    window.DeckStorage.saveDeck(deck);
    if (window.sounds) window.sounds.play('card_play');
    renderDeckBuilder();
    updateLobbyDeckBanner();
  }

  function removeCardFromCurrentDeck(cardId) {
    const deck = getCurrentEditingDeck();
    if (!deck) return;

    if (deck.isDefault) {
      const cloned = window.DeckStorage.createDeck(`${deck.name} (Моя версия)`, deck.id);
      currentEditingDeckId = cloned.id;
      showToast(`📝 Создана копия «${cloned.name}» для настройки!`);
      removeCardFromCurrentDeck(cardId);
      return;
    }

    const idx = deck.cards.lastIndexOf(cardId);
    if (idx !== -1) {
      deck.cards.splice(idx, 1);
      window.DeckStorage.saveDeck(deck);
      if (window.sounds) window.sounds.play('card_draw');
      renderDeckBuilder();
      updateLobbyDeckBanner();
    }
  }


  // --- Deck Builder Event Listeners ---
  if (btnOpenDeckBuilderHeader) {
    btnOpenDeckBuilderHeader.addEventListener('click', () => openDeckBuilderModal());
  }
  if (btnOpenDeckBuilderLobby) {
    btnOpenDeckBuilderLobby.addEventListener('click', () => openDeckBuilderModal());
  }
  if (btnCloseDeckBuilder) {
    btnCloseDeckBuilder.addEventListener('click', closeDeckBuilderModal);
  }
  if (btnApplyAndCloseDeck) {
    btnApplyAndCloseDeck.addEventListener('click', () => {
      const deck = getCurrentEditingDeck();
      if (deck && typeof window.DeckStorage !== 'undefined') {
        window.DeckStorage.setActiveDeckId(deck.id);
        showToast(`⚔️ Выбрана боевая колода «${deck.name}»!`);
      }
      closeDeckBuilderModal();
    });
  }
  if (modalDeckBuilder) {
    modalDeckBuilder.addEventListener('click', (e) => {
      if (e.target === modalDeckBuilder) closeDeckBuilderModal();
    });
  }
  if (btnCloseCardInspector) {
    btnCloseCardInspector.addEventListener('click', closeCardInspector);
  }
  if (modalCardInspector) {
    modalCardInspector.addEventListener('click', (e) => {
      if (e.target === modalCardInspector) closeCardInspector();
    });
  }

  // Hearthstone Deck Selector Dropdown
  if (btnHsDeckSelect && hsDeckDropdownMenu) {
    btnHsDeckSelect.addEventListener('click', (e) => {
      e.stopPropagation();
      const isHidden = hsDeckDropdownMenu.classList.contains('hidden');
      if (isHidden) {
        populateDeckDropdown();
        hsDeckDropdownMenu.classList.remove('hidden');
      } else {
        hsDeckDropdownMenu.classList.add('hidden');
      }
    });

    document.addEventListener('click', (e) => {
      if (hsDeckDropdownMenu && !hsDeckDropdownMenu.classList.contains('hidden')) {
        if (!hsDeckDropdownMenu.contains(e.target) && e.target !== btnHsDeckSelect && !btnHsDeckSelect.contains(e.target)) {
          hsDeckDropdownMenu.classList.add('hidden');
        }
      }
    });
  }

  // Create new custom deck
  if (btnCreateNewDeck) {
    btnCreateNewDeck.addEventListener('click', async () => {
      if (typeof window.DeckStorage === 'undefined') return;
      const customCount = window.DeckStorage.getAllDecks().filter(d => !d.isDefault).length;
      if (window.monetization && !window.monetization.canCreateCustomDeck(customCount)) {
        const limit = window.monetization.getCustomDeckLimit();
        const wantAd = await showAppConfirm(
          'Лимит слотов колод',
          `Использовано ${customCount}/${limit} слотов. Посмотрите короткую рекламу, чтобы навсегда открыть +1 слот колоды?`,
          '🎬 Открыть +1 слот',
          false
        );
        if (!wantAd) return;
        const adRes = await window.monetization.showRewardedAd('Дополнительный слот колоды (+1)');
        if (!adRes.rewarded) {
          showToast('Просмотр рекламы не завершён — слот не открыт');
          return;
        }
        window.monetization.unlockDeckSlotWithAdReward();
        refreshMonetizationUI();
        showToast(`✨ Открыт новый слот колоды! Доступно: ${window.monetization.getCustomDeckLimit()}`);
      }
      const count = window.DeckStorage.getAllDecks().filter(d => !d.isDefault).length + 1;
      const name = await showAppPrompt('Введите название для новой колоды:', `Моя колода #${count}`, 'Создать');
      if (name === null) return;
      const cleanName = name.trim() || `Моя колода #${count}`;
      const newDeck = window.DeckStorage.createDeck(cleanName, currentEditingDeckId);
      currentEditingDeckId = newDeck.id;
      showToast(`✨ Создана новая колода «${newDeck.name}»!`);
      renderDeckBuilder();
      updateLobbyDeckBanner();
    });
  }

  // Rename deck
  if (btnRenameDeck) {
    btnRenameDeck.addEventListener('click', async () => {
      const deck = getCurrentEditingDeck();
      if (!deck) return;
      if (deck.isDefault) {
        showToast('⚠️ Стандартные пресеты нельзя переименовать. Создайте свою копию кнопкой «➕ Новая»!');
        return;
      }
      const newName = await showAppPrompt('Введите новое название колоды:', deck.name, 'Сохранить');
      if (newName && newName.trim()) {
        deck.name = newName.trim();
        window.DeckStorage.saveDeck(deck);
        showToast(`✏️ Колода переименована в «${deck.name}»!`);
        renderDeckBuilder();
        updateLobbyDeckBanner();
      }
    });
  }

  // Set as combat active deck
  if (btnSetActiveDeck) {
    btnSetActiveDeck.addEventListener('click', () => {
      const deck = getCurrentEditingDeck();
      if (!deck || typeof window.DeckStorage === 'undefined') return;
      window.DeckStorage.setActiveDeckId(deck.id);
      showToast(`⭐ Колода «${deck.name}» выбрана для боя!`);
      renderDeckBuilder();
      updateLobbyDeckBanner();
    });
  }

  // Delete custom deck
  if (btnDeleteDeck) {
    btnDeleteDeck.addEventListener('click', async () => {
      const deck = getCurrentEditingDeck();
      if (!deck || deck.isDefault || typeof window.DeckStorage === 'undefined') return;
      if (await showAppConfirm('Удалить колоду', `Удалить колоду «${deck.name}»? Это действие нельзя отменить.`, 'Удалить', true)) {
        window.DeckStorage.deleteDeck(deck.id);
        currentEditingDeckId = window.DeckStorage.getActiveDeckId();
        showToast('🗑️ Пользовательская колода удалена.');
        renderDeckBuilder();
        updateLobbyDeckBanner();
      }
    });
  }

  // Autofill to 30 cards
  if (btnAutofillDeck) {
    btnAutofillDeck.addEventListener('click', () => {
      const deck = getCurrentEditingDeck();
      if (!deck) return;
      if (deck.isDefault) {
        const cloned = window.DeckStorage.createDeck(`${deck.name} (Моя версия)`, deck.id);
        currentEditingDeckId = cloned.id;
        showToast(`📝 Создана копия «${cloned.name}» для настройки!`);
        btnAutofillDeck.click();
        return;
      }
      if (deck.cards.length >= 30) {
        showToast('Колода уже полностью заполнена (30/30)!');
        return;
      }
      deck.cards = window.DeckStorage.sanitizeCardList(deck.cards);
      window.DeckStorage.saveDeck(deck);
      showToast('🪄 Колода дополнена до 30 сбалансированных карт!');
      renderDeckBuilder();
      updateLobbyDeckBanner();
    });
  }

  // Clear deck
  if (btnClearDeck) {
    btnClearDeck.addEventListener('click', async () => {
      const deck = getCurrentEditingDeck();
      if (!deck) return;
      if (deck.isDefault) {
        const cloned = window.DeckStorage.createDeck(`${deck.name} (Моя версия)`, deck.id);
        currentEditingDeckId = cloned.id;
        showToast(`📝 Создана копия «${cloned.name}» для настройки!`);
        btnClearDeck.click();
        return;
      }
      if (await showAppConfirm('Очистить колоду', 'Очистить все карты из этой колоды?', 'Очистить', true)) {
        deck.cards = [];
        window.DeckStorage.saveDeck(deck);
        showToast('🧹 Колода очищена. Теперь выберите свои карты!');
        renderDeckBuilder();
        updateLobbyDeckBanner();
      }
    });
  }

  // Hearthstone Top Back Button ("В меню")
  if (btnHsBackLobby) {
    const handleHsBack = (e) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      closeDeckBuilderModal();
    };
    btnHsBackLobby.addEventListener('click', handleHsBack);
    btnHsBackLobby.addEventListener('touchend', handleHsBack, { passive: false });
  }

  // Click on active deck banner in lobby opens deck builder
  if (lobbyDeckBanner) {
    lobbyDeckBanner.addEventListener('click', (e) => {
      if (btnOpenDeckBuilderLobby && (e.target === btnOpenDeckBuilderLobby || btnOpenDeckBuilderLobby.contains(e.target))) {
        return; // Already handled by button listener
      }
      openDeckBuilderModal();
    });
  }

  // Hearthstone Pagination (Page Flip) Buttons
  if (btnHsPrevPage) {
    btnHsPrevPage.addEventListener('click', () => turnDeckBuilderPage(-1));
  }
  if (btnHsNextPage) {
    btnHsNextPage.addEventListener('click', () => turnDeckBuilderPage(1));
  }
  if (btnHsPrevFooter) {
    btnHsPrevFooter.addEventListener('click', () => turnDeckBuilderPage(-1));
  }
  if (btnHsNextFooter) {
    btnHsNextFooter.addEventListener('click', () => turnDeckBuilderPage(1));
  }

  // Clear search button in Hearthstone filters bar
  if (btnClearSearch) {
    btnClearSearch.addEventListener('click', () => {
      if (dbSearchInput) dbSearchInput.value = '';
      currentCatalogSearch = '';
      currentDeckBuilderPage = 1;
      const deck = getCurrentEditingDeck();
      if (deck) renderCatalogCards(deck);
    });
  }

  // Mouse wheel pagination on spellbook viewport
  const hsBookViewport = document.querySelector('.hs-book-viewport');
  if (hsBookViewport) {
    hsBookViewport.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaY) > 15) {
        e.preventDefault();
        turnDeckBuilderPage(e.deltaY > 0 ? 1 : -1);
      }
    }, { passive: false });

    // Touch swipe gesture for natural mobile page flipping
    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartTime = 0;

    hsBookViewport.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        touchStartTime = Date.now();
      }
    }, { passive: true });

    hsBookViewport.addEventListener('touchend', (e) => {
      if (e.changedTouches.length === 1) {
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;
        const diffX = touchEndX - touchStartX;
        const diffY = touchEndY - touchStartY;
        const elapsed = Date.now() - touchStartTime;

        if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY) * 1.25 && elapsed < 650) {
          if (diffX < 0) {
            turnDeckBuilderPage(1); // Swipe left -> Next page
          } else {
            turnDeckBuilderPage(-1); // Swipe right -> Previous page
          }
        }
      }
    }, { passive: true });
  }

  // Window resize to adapt 2-row columns (4 cols desktop, 3 cols tablet, 2 cols mobile)
  let lastDeckBuilderResizeWidth = window.innerWidth;
  window.addEventListener('resize', () => {
    if (Math.abs(window.innerWidth - lastDeckBuilderResizeWidth) > 40) {
      lastDeckBuilderResizeWidth = window.innerWidth;
      if (screenDeckBuilder && !screenDeckBuilder.classList.contains('hidden')) {
        const deck = getCurrentEditingDeck();
        if (deck) renderCatalogCards(deck);
      }
    }
  });

  // Search input in Deck Builder
  if (dbSearchInput) {
    dbSearchInput.addEventListener('input', (e) => {
      currentCatalogSearch = e.target.value.toLowerCase().trim();
      currentDeckBuilderPage = 1;
      const deck = getCurrentEditingDeck();
      if (deck) renderCatalogCards(deck);
    });
  }

  // Magic School filter chips in Deck Builder
  if (dbCategoryChips) {
    dbCategoryChips.forEach(chip => {
      chip.addEventListener('click', () => {
        dbCategoryChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        currentCatalogCategory = chip.getAttribute('data-cat') || 'all';
        currentDeckBuilderPage = 1;
        const deck = getCurrentEditingDeck();
        if (deck) renderCatalogCards(deck);
      });
    });
  }

  // Mana filter chips in Deck Builder
  if (dbManaChips) {
    dbManaChips.forEach(chip => {
      chip.addEventListener('click', () => {
        dbManaChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        currentCatalogMana = chip.getAttribute('data-mana') || 'all';
        currentDeckBuilderPage = 1;
        const deck = getCurrentEditingDeck();
        if (deck) renderCatalogCards(deck);
      });
    });
  }

  // Mobile Deck Builder Segment Switcher
  const btnMobCatalog = document.getElementById('btn-mob-catalog');
  const btnMobRoster = document.getElementById('btn-mob-roster');
  if (btnMobCatalog && btnMobRoster) {
    btnMobCatalog.addEventListener('click', () => {
      btnMobCatalog.classList.add('active');
      btnMobRoster.classList.remove('active');
      const catSec = document.querySelector('.db-catalog-section');
      const sideSec = document.querySelector('.db-deck-sidebar');
      if (catSec) catSec.classList.remove('mobile-hidden');
      if (sideSec) sideSec.classList.add('mobile-hidden');
    });

    btnMobRoster.addEventListener('click', () => {
      btnMobRoster.classList.add('active');
      btnMobCatalog.classList.remove('active');
      const catSec = document.querySelector('.db-catalog-section');
      const sideSec = document.querySelector('.db-deck-sidebar');
      if (sideSec) sideSec.classList.remove('mobile-hidden');
      if (catSec) catSec.classList.add('mobile-hidden');
    });
  }

  // Variant select change -> toggle lobby deck banner
  if (gameVariantSelect) {
    gameVariantSelect.addEventListener('change', () => {
      updateLobbyDeckBanner();
    });
  }

  return { btnOpenDeckBuilderHeader, screenDeckBuilder, modalCardInspector, updateLobbyDeckBanner, openDeckBuilderModal, closeDeckBuilderModal, turnDeckBuilderPage, openCardInspector, closeCardInspector };
}
