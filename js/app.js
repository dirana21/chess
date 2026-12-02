// Main Chess Application Controller
document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const screenLobby = document.getElementById('screen-lobby');
  const screenGame = document.getElementById('screen-game');
  const screenWaiting = document.getElementById('screen-waiting');

  // Lobby controls
  const btnCreateOnline = document.getElementById('btn-create-online');
  const btnJoinOnline = document.getElementById('btn-join-online');
  const btnPlayBot = document.getElementById('btn-play-bot');
  const btnPassPlay = document.getElementById('btn-pass-play');

  const inputJoinCode = document.getElementById('join-code-input');
  const selectTimeControl = document.getElementById('time-control-select');
  const selectColor = document.getElementById('side-select');
  const selectBotLevel = document.getElementById('bot-level-select');

  // Waiting screen
  const displayRoomCode = document.getElementById('display-room-code');
  const displayRoomLink = document.getElementById('display-room-link');
  const btnCopyLink = document.getElementById('btn-copy-link');
  const btnCancelWait = document.getElementById('btn-cancel-wait');

  // Game UI
  const boardContainer = document.getElementById('chess-board-container');
  const timerTopEl = document.getElementById('timer-top');
  const timerBottomEl = document.getElementById('timer-bottom');
  const nameTopEl = document.getElementById('player-name-top');
  const nameBottomEl = document.getElementById('player-name-bottom');
  const capturedTopEl = document.getElementById('captured-top');
  const capturedBottomEl = document.getElementById('captured-bottom');
  const materialAdvantageEl = document.getElementById('material-advantage');
  const moveHistoryEl = document.getElementById('move-history-list');

  // Game action buttons
  const btnResign = document.getElementById('btn-resign');
  const btnOfferDraw = document.getElementById('btn-offer-draw');
  const btnFlipBoard = document.getElementById('btn-flip-board');
  const btnToggleMute = document.getElementById('btn-toggle-sound');
  const btnLeaveGame = document.getElementById('btn-leave-game');

  // Modal GameOver
  const modalGameOver = document.getElementById('modal-gameover');
  const gameOverTitle = document.getElementById('gameover-title');
  const gameOverDesc = document.getElementById('gameover-desc');
  const btnRematch = document.getElementById('btn-rematch');
  const btnReturnLobby = document.getElementById('btn-return-lobby');

  // Cards UI Elements
  const gameVariantSelect = document.getElementById('game-variant-select');
  const activeDecreesContainer = document.getElementById('active-decrees-container');
  const activeDecreesList = document.getElementById('active-decrees-list');
  const targetingBanner = document.getElementById('targeting-banner');
  const targetingCardName = document.getElementById('targeting-card-name');
  const btnCancelTarget = document.getElementById('btn-cancel-target');
  const cardDrawAnnouncement = document.getElementById('card-draw-announcement');

  // Top HUD & Game Menu Elements
  const btnGameMenuToggle = document.getElementById('btn-game-menu-toggle');
  const gameMenuDropdown = document.getElementById('game-menu-dropdown');
  const menuItemDraw = document.getElementById('menu-item-draw');
  const menuItemResign = document.getElementById('menu-item-resign');
  const menuItemFlip = document.getElementById('menu-item-flip');
  const menuItemLogs = document.getElementById('menu-item-logs');
  const menuItemSound = document.getElementById('menu-item-sound');
  const menuItemLeave = document.getElementById('menu-item-leave');

  // Semi-Transparent Cards Inventory Elements
  const btnOpenCardsInv = document.getElementById('btn-open-cards-inv');
  const hudCardsBadge = document.getElementById('hud-cards-badge');
  const hudManaBadge = document.getElementById('hud-mana-badge');
  const hudNextCardTimer = document.getElementById('hud-next-card-timer');
  const cardsInventoryOverlay = document.getElementById('cards-inventory-overlay');
  const inventoryBackdrop = document.getElementById('inventory-backdrop');
  const btnCloseInventory = document.getElementById('btn-close-inventory');
  const invCardsCount = document.getElementById('inv-cards-count');
  const invTurnsUntil = document.getElementById('inv-turns-until');
  const invManaVal = document.getElementById('inv-mana-val');
  const inventoryCardsContainer = document.getElementById('inventory-cards-container');

  // Hearthstone-style Mana System Elements
  const playerManaTray = document.getElementById('player-mana-tray');
  const opponentManaTray = document.getElementById('opponent-mana-tray');
  const playerManaText = document.getElementById('player-mana-text');
  const opponentManaText = document.getElementById('opponent-mana-text');
  const playerManaGems = document.getElementById('player-mana-gems');
  const opponentManaGems = document.getElementById('opponent-mana-gems');

  let manaWhite = { current: 1, max: 1, turnCount: 1 };
  let manaBlack = { current: 1, max: 1, turnCount: 1 };

  // Card Play History UI Elements (Left side of chessboard)
  const cardHistorySidebar = document.getElementById('card-history-sidebar');
  const cardHistoryList = document.getElementById('card-history-list');
  const cardHistoryTooltip = document.getElementById('card-history-tooltip');
  const chtName = document.getElementById('cht-name');
  const chtIcon = document.getElementById('cht-icon');
  const chtMana = document.getElementById('cht-mana');
  const chtRarityType = document.getElementById('cht-rarity-type');
  const chtCaster = document.getElementById('cht-caster');
  const chtDesc = document.getElementById('cht-desc');
  const chtTarget = document.getElementById('cht-target');

  const cardPlayHistory = [];

  // Hearthstone Turn Timer & End Turn Dock (Right side of chessboard)
  const turnTimerDock = document.getElementById('turn-timer-dock');
  const btnEndTurn = document.getElementById('btn-end-turn');
  const endTurnTitle = document.getElementById('end-turn-title');
  const endTurnTimerVal = document.getElementById('end-turn-timer-val');
  const endTurnProgressFill = document.getElementById('end-turn-progress-fill');

  let turnTimerDuration = 60;
  let turnTimerRemaining = 60;
  let turnTimerInterval = null;
  let hasMovedThisTurn = false;
  let currentTurnPlayer = 'w';

  // Active Effects HUD & Modal Elements
  const btnOpenEffectsModal = document.getElementById('btn-open-effects-modal');
  const hudEffectsBadge = document.getElementById('hud-effects-badge');
  const activeEffectsTicker = document.getElementById('active-effects-ticker');
  const sidebarEffectsCount = document.getElementById('sidebar-effects-count');
  const effectDetailsModal = document.getElementById('effect-details-modal');
  const effectModalBackdrop = document.getElementById('effect-modal-backdrop');
  const btnCloseEffectModal = document.getElementById('btn-close-effect-modal');
  const btnEffectModalOk = document.getElementById('btn-effect-modal-ok');
  const effectModalTabs = document.getElementById('effect-modal-tabs');
  const effectModalDialog = document.querySelector('.effect-modal-dialog');
  const effectModalIcon = document.getElementById('effect-modal-icon');
  const effectModalBadge = document.getElementById('effect-modal-badge');
  const effectModalTitle = document.getElementById('effect-modal-title');
  const effectModalTurns = document.getElementById('effect-modal-turns');
  const effectModalTarget = document.getElementById('effect-modal-target');
  const effectModalTrigger = document.getElementById('effect-modal-trigger');
  const effectModalPenalty = document.getElementById('effect-modal-penalty');
  const effectModalAdvice = document.getElementById('effect-modal-advice');

  // Card Showcase Cinematic Elements
  const cardShowcaseOverlay = document.getElementById('card-showcase-overlay');
  const showcaseBanner = document.getElementById('showcase-banner');
  const showcaseCasterIcon = document.getElementById('showcase-caster-icon');
  const showcaseCasterTitle = document.getElementById('showcase-caster-title');
  const showcaseCard = document.getElementById('showcase-card');
  const showcaseGem = document.getElementById('showcase-gem');
  const showcaseType = document.getElementById('showcase-type');
  const showcaseIcon = document.getElementById('showcase-icon');
  const showcaseName = document.getElementById('showcase-name');
  const showcaseDesc = document.getElementById('showcase-desc');
  const showcaseTargetTag = document.getElementById('showcase-target-tag');
  const showcaseTargetText = document.getElementById('showcase-target-text');

  // Rules & Spell Book Elements
  const btnOpenRulesHeader = document.getElementById('btn-open-rules-header');
  const btnOpenRulesLobby = document.getElementById('btn-open-rules-lobby');
  const menuItemRules = document.getElementById('menu-item-rules');
  const btnOpenRulesInv = document.getElementById('btn-open-rules-inv');
  const modalRules = document.getElementById('modal-rules');
  const btnCloseRules = document.getElementById('btn-close-rules');
  const btnCloseRulesOk = document.getElementById('btn-close-rules-ok');
  const rulesTabBtns = document.querySelectorAll('.rules-tab-btn');
  const rulesTabContents = document.querySelectorAll('.rules-tab-content');

  function openRulesModal(tabName = 'cards-guide') {
    if (!modalRules) return;
    switchRulesTab(tabName);
    modalRules.classList.remove('hidden');
  }

  function closeRulesModal() {
    if (!modalRules) return;
    modalRules.classList.add('hidden');
  }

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

  let currentSpellbookCategory = 'all';
  let currentSpellbookMana = 'all';
  let currentSpellbookRarity = 'all';
  let currentSpellbookSearch = '';

  function renderDynamicSpellbook() {
    const listEl = document.getElementById('spellbook-dynamic-list');
    if (!listEl) return;

    listEl.innerHTML = '';
    const cards = (typeof CARDS_DATABASE !== 'undefined') ? CARDS_DATABASE : [];

    const filtered = cards.filter(card => {
      // 1. Category Filter
      if (currentSpellbookCategory !== 'all' && card.category !== currentSpellbookCategory) return false;

      // 2. Mana Filter
      if (currentSpellbookMana !== 'all') {
        const cost = card.manaCost || 1;
        if (currentSpellbookMana === '5+') {
          if (cost < 5) return false;
        } else if (cost !== parseInt(currentSpellbookMana, 10)) {
          return false;
        }
      }

      // 3. Rarity Filter
      if (currentSpellbookRarity !== 'all' && card.rarity !== currentSpellbookRarity) return false;

      // 4. Text Search
      if (currentSpellbookSearch) {
        const catData = (typeof CARD_CATEGORIES !== 'undefined' && CARD_CATEGORIES[card.category]) || { name: '' };
        const text = `${card.name} ${card.description} ${card.tip || ''} ${card.type} ${catData.name}`.toLowerCase();
        if (!text.includes(currentSpellbookSearch)) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div style="text-align: center; padding: 2rem; color: var(--text-muted);">
          <div style="font-size: 2rem; margin-bottom: 0.5rem;">🔍</div>
          Карты по выбранным критериям не найдены. Попробуйте изменить или сбросить фильтры.
        </div>
      `;
      return;
    }

    filtered.forEach(card => {
      const rarityData = (typeof CARD_RARITIES !== 'undefined' && CARD_RARITIES[card.rarity]) || { name: card.rarity, color: '#60a5fa' };
      const catData = (typeof CARD_CATEGORIES !== 'undefined' && CARD_CATEGORIES[card.category]) || { name: 'Магия', icon: '✨', color: '#818cf8' };
      const cardEl = document.createElement('div');
      cardEl.className = `spellbook-card rarity-${card.rarity.toLowerCase()}`;

      const typeLabel = card.type === 'decree' 
        ? (card.duration ? `УКАЗ • ${card.duration} ХОДА` : 'УКАЗ')
        : (card.duration ? `ЗАКЛИНАНИЕ • ${card.duration} ХОДА` : 'ЗАКЛИНАНИЕ');

      cardEl.innerHTML = `
        <div class="sbc-header">
          <span class="sbc-icon">${card.icon}</span>
          <div class="sbc-title-group">
            <div class="sbc-name">${card.name}</div>
            <div class="sbc-tags">
              <span class="sbc-mana-badge">💎 ${card.manaCost || 1} Маны</span>
              <span class="sbc-cat-badge" style="background: ${catData.color}22; border-color: ${catData.color}66; color: ${catData.color}">${catData.icon} ${catData.name}</span>
              <span class="sbc-tag ${card.type}">${typeLabel}</span>
              <span class="sbc-rarity ${card.rarity.toLowerCase()}">${rarityData.name}</span>
            </div>
          </div>
        </div>
        <div class="sbc-desc">${card.description}</div>
        ${card.tip ? `<div class="sbc-tip">💡 Совет: ${card.tip}</div>` : ''}
      `;
      listEl.appendChild(cardEl);
    });
  }

  function switchRulesTab(tabId) {
    if (rulesTabBtns) {
      rulesTabBtns.forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-tab') === tabId);
      });
    }
    if (rulesTabContents) {
      rulesTabContents.forEach(content => {
        const isTarget = content.id === `tab-${tabId}`;
        content.classList.toggle('hidden', !isTarget);
        content.classList.toggle('active', isTarget);
      });
    }
    if (tabId === 'spellbook') {
      renderDynamicSpellbook();
    }
  }

  let showcaseTimeout = null;

  function getCardPerspectiveDescription(card, isViewerCaster, targetSquare = null) {
    if (!card) return '';
    if (isViewerCaster) return card.description;

    const sq = targetSquare ? targetSquare.toUpperCase() : '';
    switch (card.id) {
      case 'curse_knight':
        return 'Если вы походите своим Конём в течение 2 ходов — ваш конь застынет во льду на 1 ход!';
      case 'curse_rook':
        return 'Если вы походите своей Ладьёй в течение 2 ходов — соперник получит +1 бонусную карту!';
      case 'curse_bishop':
        return 'Ваши Слоны ослеплены на 2 хода: они могут перемещаться, но не могут брать фигуры соперника!';
      case 'forbidden_square':
        return sq
          ? `Клетка ${sq} заминирована: если ваша фигура наступит на неё, она застынет во льду на 1 ход!`
          : 'Клетка доски заминирована: если ваша фигура наступит на неё, она застынет во льду на 1 ход!';
      case 'queen_burden':
        return 'Ваш Ферзь перегружен на 2 хода: вы можете ходить ферзём максимум на 2 клетки!';
      case 'tax_castle':
        return 'Если вы совершите рокировку — ваш Король застынет во льду на 1 ход!';
      case 'blood_tribute':
        return 'Если вы срубите фигуру соперника — ваша атаковавшая фигура застынет во льду на 1 ход!';
      case 'freeze_piece':
        return sq
          ? `Ваша фигура на клетке ${sq} заморожена во льду на 1 ход и не может двигаться!`
          : 'Ваша фигура заморожена во льду на 1 ход и не может двигаться!';
      case 'divine_storm':
        return 'Все ваши Кони и Слоны оглушены небесным громом на 1 ход и не могут ходить!';
      case 'smoke_screen':
        return 'В указанной области 2х2 клетки на 1 ход запрещены любые взятия фигур!';
      case 'kings_shield':
        return 'Король соперника получил ауру стойкости: он неуязвим к шахам от ваших коней и пешек на 2 хода!';
      case 'time_warp':
        return 'У вас отнято 15 секунд на таймере, а соперник получил +45 секунд!';
      case 'reinforcements':
        return sq
          ? `Соперник возродил пешку на клетке ${sq}!`
          : 'Соперник возродил потерянную пешку!';
      case 'infantry_march':
        return 'Пешка соперника мгновенно шагнула вперёд на 1 клетку без траты хода!';
      case 'shadow_swap':
        return 'Соперник поменял местами своего Коня и свою Пешку на доске!';
      case 'alchemist_gold':
        return 'Соперник сбросил карту и получил 2 новые случайные карты в руку!';
      case 'explosive_trap':
        return 'Секрет соперника: если вы шагнёте на его половину доски — ваша фигура застынет во льду на 1 ход!';
      case 'gravity_well':
        return 'Гравитационная воронка: если вы войдёте в центр (d4, d5, e4, e5), ваша фигура замёрзнет на 1 ход!';
      case 'curse_greed':
        return 'Проклятие Жадности: если вы срубите пешку соперника — потеряете карту из руки, а он получит +1 карту!';
      case 'counterspell':
        return 'Секрет соперника: ваше следующее разыгранное заклинание будет отменено!';
      case 'divine_shield':
        return sq
          ? `Фигура соперника на клетке ${sq} защищена Божественным Щитом на 2 хода и не может быть взята!`
          : 'Фигура соперника защищена Божественным Щитом на 2 хода!';
      case 'void_teleport':
        return 'Соперник открыл Портал Бездны и телепортировал свою фигуру в безопасное место!';
      case 'mirror_image':
        return 'Соперник призвал две призрачные пешки для укрепления позиций!';
      case 'polymorph':
        return sq
          ? `Ваш офицер на клетке ${sq} обращён в беззащитную пешку-лягушку на 2 хода!`
          : 'Ваш офицер обращён в пешку-лягушку на 2 хода!';
      case 'deadly_poison':
        return sq
          ? `Пешка соперника на ${sq} покрыта смертельным ядом! Не берите её, иначе нападавший погибнет!`
          : 'Пешка соперника ядовита!';
      case 'whirlwind':
        return 'Вихрь ветров сдвинул всех коней на доске на 1 клетку вправо!';
      case 'iron_guard':
        return sq
          ? `Фигура соперника на ${sq} получила Железный Панцирь и неуязвима ко льду на 2 хода!`
          : 'Фигура соперника получила Железный Панцирь!';
      case 'arcane_intellect':
        return 'Соперник постиг Чародейский Интеллект и взял +2 новые карты из колоды!';
      case 'mind_vision':
        return 'Соперник заглянул в ваш разум и скопировал случайную карту из вашей руки!';
      case 'confusion_step':
        return sq
          ? `Ваша фигура на клетке ${sq} оглушена астральным ударом и застыла во льду на 1 ход!`
          : 'Ваша фигура оглушена и застыла во льду на 1 ход!';
      case 'meteor_strike':
        return sq
          ? `Пылающий метеорит упал на клетку ${sq} и стёр вашу фигуру с доски!`
          : 'Метеоритный удар уничтожил вашу фигуру!';
      case 'blessing_kings':
        return sq
          ? `Пешка соперника на клетке ${sq} благословлена и стала верным Конём!`
          : 'Пешка соперника стала Конём!';
      case 'holy_well':
        return 'Священный источник сокрушил весь лёд: все фигуры соперника очищены от заморозки!';
      case 'resurrection':
        return sq
          ? `Соперник совершил Великое Возрождение и призвал павшего Коня на клетку ${sq}!`
          : 'Соперник призвал павшего Коня на поле боя!';
      case 'frostmourne':
        return sq
          ? `Фигура соперника на клетке ${sq} зачарована «Ледяной Скорбью»: при взятии она замораживает ваших соседей!`
          : 'Фигура соперника зачарована «Ледяной Скорбью»: при взятии она замораживает соседние фигуры!';
      case 'shadow_bolt':
        return sq
          ? `Ваша фигура отброшена Теневым Разрядом на ${sq} назад к тылу!`
          : 'Ваша фигура поражена Теневым Разрядом и отброшена назад!';
      case 'healing_prayer':
        return 'Соперник применил «Слово Очищения» и развеял все ваши указы, ловушки и заморозки!';
      case 'arrow_volley':
        return 'Шквал стрел накрыл горизонталь и заморозил ваши пешки на 1 ход!';
      case 'spell_reflect':
        return 'Секрет: ваше следующее заклинание будет отражено, а соперник возьмёт +2 карты!';
      case 'kings_gambit':
        return 'Соперник совершил Королевский Гамбит: Король и Ладья внезапно поменялись местами!';
      case 'ice_barrier':
        return 'Секрет: если вы объявите шах — ваша атакующая фигура застынет во льду на 1 ход!';
      case 'chain_lightning':
        return sq
          ? `Цепная молния поразила клетку ${sq} и сковала льдом соседние фигуры вашей армии!`
          : 'Цепная молния поразила несколько ваших фигур ледяным разрядом!';
      case 'shield_wall':
        return 'Пехотный строй защищён Стеной Щитов: союзные пешки получили иммунитет ко льду на 2 хода!';
      case 'blood_pact':
        return 'Кровавый Пакт: принесено в жертву 20 секунд времени ради 2 новых карт!';
      case 'earthquake':
        return 'Землетрясение сотрясло пешечные ряды на доске, сдвинув заблокированные пешки!';
      case 'spell_theft':
        return 'Соперник совершил Похищение Магии и украл случайную карту прямо из вашей руки!';
      case 'blizzard':
        return 'Великая Снежная Буря обрушилась на доску: вся ваша армия заморожена на 1 ход!';
      case 'doomsday':
        return 'Секрет Судного Дня: если вы не сделаете взятие — одна из ваших пешек исчезнет!';
      case 'fire_trail':
        return sq
          ? `Клетка ${sq} объята пламенем Огненного Следа на 2 хода! Наступивший сгорит!`
          : 'Клетка доски охвачена пламенем на 2 хода!';
      case 'coronation':
        return sq
          ? `Великая Коронация: союзный офицер соперника на ${sq} возвысился до Ферзя (👑)!`
          : 'Союзный офицер соперника возвысился до могучего Ферзя!';
      default:
        return card.description;
    }
  }

  function showCardPlayCinematic(card, isMe, targetText = null) {
    if (!cardShowcaseOverlay) return;

    if (showcaseTimeout) {
      clearTimeout(showcaseTimeout);
      showcaseTimeout = null;
    }

    const rarityData = CARD_RARITIES[card.rarity] || CARD_RARITIES.COMMON;
    showcaseCard.style.setProperty('--showcase-bg', rarityData.bg);
    showcaseCard.style.setProperty('--showcase-border', rarityData.border);

    if (isMe) {
      showcaseBanner.className = 'showcase-banner caster-you';
      showcaseCasterIcon.textContent = '👑';
      showcaseCasterTitle.textContent = 'ВЫ СЫГРАЛИ КАРТУ:';
      showcaseDesc.textContent = card.description;
    } else {
      showcaseBanner.className = 'showcase-banner caster-enemy';
      showcaseCasterIcon.textContent = '⚔️';
      showcaseCasterTitle.textContent = 'СОПЕРНИК СЫГРАЛ КАРТУ:';
      showcaseDesc.textContent = getCardPerspectiveDescription(card, false, targetText);
    }

    showcaseType.textContent = card.type === 'decree' ? 'УКАЗ / ПРОКЛЯТИЕ' : 'ЗАКЛИНАНИЕ';
    showcaseIcon.textContent = card.icon;
    showcaseName.textContent = card.name;

    if (targetText) {
      showcaseTargetTag.classList.remove('hidden');
      showcaseTargetText.textContent = targetText;
    } else {
      showcaseTargetTag.classList.add('hidden');
    }

    cardShowcaseOverlay.classList.remove('hidden');

    showcaseTimeout = setTimeout(() => {
      cardShowcaseOverlay.classList.add('hidden');
      showcaseTimeout = null;
    }, 3000);
  }

  function findPieceSquares(color, types = null) {
    if (!game) return [];
    const squares = [];
    const b = game.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = b[r][c];
        if (p && p.color === color && (!types || types.includes(p.type))) {
          squares.push(String.fromCharCode(97 + c) + (8 - r));
        }
      }
    }
    return squares;
  }

  function _sqToPct(sq) {
    if (!sq || sq.length < 2) return { x: 50, y: 50 };
    const fIdx = sq.charCodeAt(0) - 97;
    const rIdx = parseInt(sq[1], 10) - 1;
    const orientedBlack = boardUI && boardUI.orientation === 'b';
    const col = orientedBlack ? (7 - fIdx) : fIdx;
    const row = orientedBlack ? rIdx : (7 - rIdx);
    return {
      x: (col + 0.5) * 12.5,
      y: (row + 0.5) * 12.5
    };
  }

  function playCardBoardAnimation(card, animOpts = {}) {
    if (!boardUI || !boardUI.fxLayer || !card) return;
    const fxLayer = boardUI.fxLayer;

    const theme = animOpts.fxTheme || 'arcane';
    const squares = Array.from(new Set((animOpts.affectedSquares || []).filter(Boolean)));
    const paths = Array.isArray(animOpts.paths) ? animOpts.paths : [];
    const isMe = animOpts.isMe !== false;

    const instance = document.createElement('div');
    instance.className = `fx-instance fx-theme-${theme}`;

    if (animOpts.boardWave) {
      const wave = document.createElement('div');
      wave.className = 'fx-board-wave';
      instance.appendChild(wave);
    }

    // Build SVG projectile beam from caster side + movement/chain arrows
    const primarySq = animOpts.targetSquare || squares[0] || (paths[0] && paths[0].to) || null;
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'fx-svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('preserveAspectRatio', 'none');

    const markerId = 'fx-arrow-' + Math.random().toString(36).slice(2, 8);
    const defs = document.createElementNS(svgNS, 'defs');
    const marker = document.createElementNS(svgNS, 'marker');
    marker.setAttribute('id', markerId);
    marker.setAttribute('viewBox', '0 0 10 10');
    marker.setAttribute('refX', '7.5');
    marker.setAttribute('refY', '5');
    marker.setAttribute('markerWidth', '4.2');
    marker.setAttribute('markerHeight', '4.2');
    marker.setAttribute('orient', 'auto-start-reverse');
    const arrowPath = document.createElementNS(svgNS, 'path');
    arrowPath.setAttribute('d', 'M 0 1.5 L 9 5 L 0 8.5 z');
    arrowPath.setAttribute('fill', 'currentColor');
    marker.appendChild(arrowPath);
    defs.appendChild(marker);
    svg.appendChild(defs);

    const originX = 50;
    const originY = isMe ? 99 : 1;
    const beamTarget = primarySq ? _sqToPct(primarySq) : { x: 50, y: 50 };
    if (!animOpts.skipCastBeam) {
      const ctrlX = (originX + beamTarget.x) / 2 + (beamTarget.x >= 50 ? -12 : 12);
      const ctrlY = (originY + beamTarget.y) / 2;
      const beam = document.createElementNS(svgNS, 'path');
      beam.setAttribute('d', `M ${originX} ${originY} Q ${ctrlX} ${ctrlY} ${beamTarget.x} ${beamTarget.y}`);
      beam.setAttribute('class', 'fx-beam-line');
      beam.setAttribute('stroke', 'currentColor');
      if (primarySq) beam.setAttribute('marker-end', `url(#${markerId})`);
      svg.appendChild(beam);
    }

    paths.forEach(p => {
      if (!p || !p.from || !p.to) return;
      const a = _sqToPct(p.from);
      const b = _sqToPct(p.to);
      const line = document.createElementNS(svgNS, 'path');
      const mx = (a.x + b.x) / 2 + (a.y === b.y ? 0 : (a.x <= b.x ? 5 : -5));
      const my = (a.y + b.y) / 2 - 6;
      const dStr = `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`;
      line.setAttribute('d', dStr);
      line.setAttribute('class', 'fx-path-arc');
      line.setAttribute('stroke', 'currentColor');
      line.setAttribute('marker-end', `url(#${markerId})`);
      if (p.bidirectional) line.setAttribute('marker-start', `url(#${markerId})`);
      svg.appendChild(line);

      // Travelling luminous energy orb along the transfer arc
      const orb = document.createElementNS(svgNS, 'circle');
      orb.setAttribute('r', '2.1');
      orb.setAttribute('class', 'fx-travel-orb');
      const animMotion = document.createElementNS(svgNS, 'animateMotion');
      animMotion.setAttribute('dur', '1.05s');
      animMotion.setAttribute('repeatCount', '2');
      animMotion.setAttribute('path', dStr);
      orb.appendChild(animMotion);
      svg.appendChild(orb);
    });

    instance.appendChild(svg);

    // Per-square lingering spotlights + staggered impact bursts
    const burstIcon = animOpts.burstIcon || card.icon || '✨';
    squares.forEach((sq, idx) => {
      const pt = _sqToPct(sq);
      const delay = `${Math.min(idx * 0.085, 0.55).toFixed(2)}s`;

      const spotlight = document.createElement('div');
      spotlight.className = 'fx-spotlight-square';
      spotlight.style.left = `${pt.x}%`;
      spotlight.style.top = `${pt.y}%`;
      spotlight.style.setProperty('--fx-delay', delay);
      instance.appendChild(spotlight);

      const burst = document.createElement('div');
      burst.className = 'fx-burst';
      burst.style.left = `${pt.x}%`;
      burst.style.top = `${pt.y}%`;
      burst.style.setProperty('--fx-delay', delay);
      burst.innerHTML = `<div class="fx-burst-ring"></div><span class="fx-burst-icon">${burstIcon}</span>`;
      instance.appendChild(burst);
    });

    // Floating readable action label right over primary square or board center
    const labelText = animOpts.label || `${card.icon} ${card.name}`;
    const labelPt = primarySq ? _sqToPct(primarySq) : { x: 50, y: 50 };
    const clampedX = Math.max(20, Math.min(80, labelPt.x));
    const clampedY = Math.max(16, Math.min(90, labelPt.y));
    const labelEl = document.createElement('div');
    labelEl.className = 'fx-action-label';
    labelEl.style.left = `${clampedX}%`;
    labelEl.style.top = `${clampedY}%`;
    labelEl.textContent = labelText;
    instance.appendChild(labelEl);

    fxLayer.appendChild(instance);
    setTimeout(() => {
      if (instance.parentNode) instance.parentNode.removeChild(instance);
    }, 2950);
  }

  if (cardShowcaseOverlay) {
    cardShowcaseOverlay.addEventListener('click', () => {
      if (showcaseTimeout) {
        clearTimeout(showcaseTimeout);
        showcaseTimeout = null;
      }
      cardShowcaseOverlay.classList.add('hidden');
    });
  }

  // Chat & Reactions
  const chatMessagesEl = document.getElementById('chat-messages');
  const chatInput = document.getElementById('chat-input');
  const btnSendChat = document.getElementById('btn-send-chat');
  const emojiBtns = document.querySelectorAll('.emoji-btn');

  // Notifications Toast
  const toastContainer = document.getElementById('toast-container');

  // Logs Diagnostic UI Elements
  const btnOpenLogs = document.getElementById('btn-open-logs');
  const modalLogs = document.getElementById('modal-logs');
  const btnCloseLogs = document.getElementById('btn-close-logs');
  const logsBadge = document.getElementById('logs-badge');
  const logsViewer = document.getElementById('logs-viewer');
  const logConnectionStatus = document.getElementById('log-connection-status');
  const logStatusDot = document.getElementById('log-status-dot');
  const logMetaInfo = document.getElementById('log-meta-info');
  const btnCopyLogs = document.getElementById('btn-copy-logs');
  const btnClearLogs = document.getElementById('btn-clear-logs');
  const countAllLogs = document.getElementById('count-all-logs');
  const countErrorLogs = document.getElementById('count-error-logs');
  const countNetLogs = document.getElementById('count-net-logs');
  let currentLogFilter = 'all';

  function updateLogsBadge() {
    if (!window.logger || !logsBadge) return;
    const errors = window.logger.errorCount;
    if (errors > 0) {
      logsBadge.textContent = errors;
      logsBadge.classList.remove('hidden');
    } else {
      logsBadge.classList.add('hidden');
    }
    if (countAllLogs) countAllLogs.textContent = window.logger.logs.length;
    if (countErrorLogs) countErrorLogs.textContent = window.logger.errorCount + window.logger.warnCount;
    if (countNetLogs) countNetLogs.textContent = window.logger.netCount;

    const errBtn = document.querySelector('.btn-filter.filter-errors');
    if (errBtn) {
      errBtn.classList.toggle('has-errors', (window.logger.errorCount + window.logger.warnCount) > 0);
    }
  }

  function escapeHtml(str) {
    if (typeof str !== 'string') return String(str);
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderLogs() {
    if (!logsViewer || !window.logger) return;
    const logs = window.logger.getLogs(currentLogFilter);
    logsViewer.innerHTML = '';

    if (logs.length === 0) {
      logsViewer.innerHTML = '<div style="color: #64748b; text-align: center; padding: 2rem;">Записей в логе пока нет</div>';
      return;
    }

    logs.forEach(l => {
      const entryEl = document.createElement('div');
      entryEl.className = `log-entry level-${l.level}`;
      
      let detailsHtml = '';
      if (l.details) {
        detailsHtml = `<div class="log-details-block">${escapeHtml(JSON.stringify(l.details, null, 2))}</div>`;
      }

      entryEl.innerHTML = `
        <div class="log-header-line">
          <span class="log-time">${l.time}</span>
          <span class="log-tag">${l.category}</span>
          <span class="log-msg">${escapeHtml(l.message)}</span>
        </div>
        ${detailsHtml}
      `;
      logsViewer.appendChild(entryEl);
    });

    logsViewer.scrollTop = logsViewer.scrollHeight;

    if (logConnectionStatus && logStatusDot) {
      const isConn = network && network.isConnected();
      logStatusDot.className = `status-dot ${isConn ? 'online' : 'offline'}`;
      logConnectionStatus.textContent = isConn ? 'Статус: Подключено (WebRTC P2P)' : 'Статус: Не подключено';
    }

    if (logMetaInfo) {
      logMetaInfo.textContent = `Комната: ${network && network.roomCode ? network.roomCode : '—'} | Вы: ${myColor === 'w' ? 'Белые' : 'Чёрные'} | Режим: ${mode}`;
    }

    updateLogsBadge();
  }

  function openLogsModal() {
    renderLogs();
    if (modalLogs) modalLogs.classList.remove('hidden');
  }

  function closeLogsModal() {
    if (modalLogs) modalLogs.classList.add('hidden');
  }

  if (btnOpenLogs) btnOpenLogs.addEventListener('click', openLogsModal);
  if (btnCloseLogs) btnCloseLogs.addEventListener('click', closeLogsModal);

  document.querySelectorAll('.logs-filter-bar .btn-filter').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.logs-filter-bar .btn-filter').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentLogFilter = btn.dataset.filter;
      renderLogs();
    });
  });

  if (btnCopyLogs) {
    btnCopyLogs.addEventListener('click', () => {
      if (!window.logger) return;
      const meta = {
        roomCode: network ? network.roomCode : null,
        myName,
        myColor,
        opponentName,
        opponentColor,
        connected: network ? network.isConnected() : false,
        mode,
        variant: gameVariant
      };
      const text = window.logger.exportFormattedText(meta);
      navigator.clipboard.writeText(text).then(() => {
        showToast('📋 Логи скопированы в буфер обмена!');
      }).catch(() => {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        showToast('📋 Логи скопированы!');
      });
    });
  }

  if (btnClearLogs) {
    btnClearLogs.addEventListener('click', () => {
      if (window.logger) {
        window.logger.clear();
        renderLogs();
        showToast('Логи очищены');
      }
    });
  }

  if (window.logger) {
    window.logger.onLog(() => {
      updateLogsBadge();
      if (modalLogs && !modalLogs.classList.contains('hidden')) {
        renderLogs();
      }
    });
    updateLogsBadge();
  }

  // Application State
  let game = new Chess();
  let network = new ChessNetwork();
  let bot = new ChessBot();
  let deckManager = new CardDeckManager();
  let botDeckManager = null;
  let boardUI = null;
  let gameEnded = false;
  let pendingOnlineConfig = null;

  if (game && typeof game.set_freeze_fn === 'function') {
    game.set_freeze_fn((sq) => (gameVariant === 'cards' && deckManager) ? deckManager.isPieceFrozen(sq) : false);
  }

  let mode = 'online'; // 'online', 'bot', 'pass'
  let gameVariant = 'cards'; // 'cards' or 'classic'
  let myColor = 'w';
  let opponentColor = 'b';
  let opponentName = 'Соперник';
  let myName = 'Вы';
  let botDifficulty = 'medium';

  let totalMovesCount = 0;
  let pendingCard = null; // Card currently being targeted
  let targetingStep = 1;
  let shadowSwapKnight = null;
  let voidTeleportPiece = null;

  // Timers
  let timeInitial = 600; // in seconds (10 min)
  let timerWhite = timeInitial;
  let timerBlack = timeInitial;
  let timerInterval = null;

  const appDialogModal = document.getElementById('app-dialog-modal');
  const appDialogTitle = document.getElementById('app-dialog-title');
  const appDialogMessage = document.getElementById('app-dialog-message');
  const appDialogInput = document.getElementById('app-dialog-input');
  const appDialogCancel = document.getElementById('app-dialog-cancel');
  const appDialogOk = document.getElementById('app-dialog-ok');

  function showAppConfirm(title, message, okText = 'Да', danger = false) {
    if (!appDialogModal || !appDialogTitle || !appDialogMessage || !appDialogOk || !appDialogCancel) {
      return Promise.resolve(window.confirm(message || title));
    }
    return new Promise((resolve) => {
      appDialogTitle.textContent = title || 'Подтверждение';
      appDialogMessage.textContent = message || '';
      appDialogMessage.classList.toggle('hidden', !message);
      if (appDialogInput) appDialogInput.classList.add('hidden');
      appDialogOk.textContent = okText;
      appDialogOk.className = danger ? 'btn btn-danger-confirm' : 'btn btn-primary';
      appDialogCancel.classList.remove('hidden');

      const cleanup = (result) => {
        appDialogModal.classList.add('hidden');
        appDialogOk.onclick = null;
        appDialogCancel.onclick = null;
        appDialogModal.onclick = null;
        resolve(result);
      };
      appDialogOk.onclick = () => cleanup(true);
      appDialogCancel.onclick = () => cleanup(false);
      appDialogModal.onclick = (e) => { if (e.target === appDialogModal) cleanup(false); };
      appDialogModal.classList.remove('hidden');
    });
  }

  function showAppPrompt(title, defaultValue = '', okText = 'Сохранить') {
    if (!appDialogModal || !appDialogTitle || !appDialogInput || !appDialogOk || !appDialogCancel) {
      return Promise.resolve(window.prompt(title, defaultValue));
    }
    return new Promise((resolve) => {
      appDialogTitle.textContent = title || 'Введите значение';
      appDialogMessage.classList.add('hidden');
      appDialogInput.classList.remove('hidden');
      appDialogInput.value = defaultValue || '';
      appDialogOk.textContent = okText;
      appDialogOk.className = 'btn btn-primary';
      appDialogCancel.classList.remove('hidden');

      const cleanup = (val) => {
        appDialogModal.classList.add('hidden');
        appDialogOk.onclick = null;
        appDialogCancel.onclick = null;
        appDialogInput.onkeydown = null;
        appDialogModal.onclick = null;
        resolve(val);
      };
      appDialogOk.onclick = () => cleanup(appDialogInput.value);
      appDialogCancel.onclick = () => cleanup(null);
      appDialogInput.onkeydown = (e) => {
        if (e.key === 'Enter') cleanup(appDialogInput.value);
        if (e.key === 'Escape') cleanup(null);
      };
      appDialogModal.onclick = (e) => { if (e.target === appDialogModal) cleanup(null); };
      appDialogModal.classList.remove('hidden');
      setTimeout(() => { appDialogInput.focus(); appDialogInput.select(); }, 50);
    });
  }

  function showToast(message, duration = 3000) {
    while (toastContainer && toastContainer.children.length >= 3) {
      toastContainer.firstElementChild.remove();
    }
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  function initBoard() {
    boardUI = new ChessBoardUI(boardContainer, {
      orientation: myColor,
      interactive: true,
      deckManager: gameVariant === 'cards' ? deckManager : null,
      playerColor: (mode === 'online' || mode === 'bot') ? myColor : null,
      onMove: handleLocalMove,
      onSquareTargeted: handleSquareTargeted,
      hasMovedThisTurn: () => hasMovedThisTurn && gameVariant === 'cards',
      getActiveTurnColor: () => (gameVariant === 'cards') ? currentTurnPlayer : (game ? game.turn() : 'w')
    });
    boardUI.setGame(game);
  }

  function switchScreen(screen) {
    if (screen !== screenGame) {
      stopTurnTimer();
      hideCardHistoryTooltip();
    }
    screenLobby.classList.add('hidden');
    screenWaiting.classList.add('hidden');
    screenGame.classList.add('hidden');
    if (screenDeckBuilder) screenDeckBuilder.classList.add('hidden');

    // Only show "Колоды" button in the lobby header; hide during game and waiting
    if (btnOpenDeckBuilderHeader) {
      if (screen === screenLobby) {
        btnOpenDeckBuilderHeader.classList.remove('hidden');
      } else {
        btnOpenDeckBuilderHeader.classList.add('hidden');
      }
    }

    screen.classList.remove('hidden');

    if (window.monetization) {
      if (screen === screenLobby) {
        window.monetization.showLobbyBanner();
      } else {
        window.monetization.hideLobbyBanner();
      }
      refreshMonetizationUI();
    }
  }

  let botMulliganUsed = false;
  let lastMatchReward = 0;
  let doubleRewardClaimed = false;

  function applyMonetizationBoardAndPieces() {
    const mon = window.monetization;
    const boardTheme = mon ? mon.resolveBoardTheme(gameVariant) : (gameVariant === 'cards' ? 'arcane' : 'classic');
    const pieceTheme = mon ? mon.resolvePieceTheme(gameVariant) : (gameVariant === 'cards' ? 'arcane' : 'classic');

    if (typeof window !== 'undefined') {
      window.activePieceTheme = pieceTheme;
    }

    const boardSec = document.querySelector('.game-board-section');
    if (boardSec) {
      boardSec.classList.toggle('cards-mode', gameVariant === 'cards');
      boardSec.classList.toggle('classic-mode', gameVariant !== 'cards');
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

  // --- Timer Engine ---
  function startTimer() {
    stopTimer();
    if (timeInitial <= 0) {
      updateTimerDisplay();
      return;
    }

    timerInterval = setInterval(() => {
      if (game.game_over()) {
        stopTimer();
        return;
      }

      const activeColor = (gameVariant === 'cards') ? currentTurnPlayer : game.turn();
      if (activeColor === 'w') {
        timerWhite = Math.max(0, timerWhite - 1);
        if (timerWhite === 0) {
          handleTimeout('w');
        }
      } else {
        timerBlack = Math.max(0, timerBlack - 1);
        if (timerBlack === 0) {
          handleTimeout('b');
        }
      }
      updateTimerDisplay();
    }, 1000);
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function formatTime(seconds) {
    if (seconds <= 0 && timeInitial <= 0) return '∞';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function updateTimerDisplay() {
    const whiteStr = formatTime(timerWhite);
    const blackStr = formatTime(timerBlack);

    const bottomTimer = myColor === 'w' ? timerWhite : timerBlack;
    const topTimer = myColor === 'w' ? timerBlack : timerWhite;

    timerBottomEl.textContent = myColor === 'w' ? whiteStr : blackStr;
    timerTopEl.textContent = myColor === 'w' ? blackStr : whiteStr;

    timerBottomEl.classList.toggle('low-time', bottomTimer > 0 && bottomTimer <= 30);
    timerTopEl.classList.toggle('low-time', topTimer > 0 && topTimer <= 30);

    const activeColor = (gameVariant === 'cards') ? currentTurnPlayer : game.turn();
    timerBottomEl.classList.toggle('active-turn', activeColor === myColor);
    timerTopEl.classList.toggle('active-turn', activeColor !== myColor);
  }

  function handleTimeout(lostColor) {
    stopTimer();
    const winner = lostColor === 'w' ? 'Чёрные' : 'Белые';
    endGame(`Время вышло!`, `Победа: ${winner}`);
  }

  // --- Card System Engine ---
  function openCardsInventory() {
    renderCardsHand();
    if (cardsInventoryOverlay) cardsInventoryOverlay.classList.remove('hidden');
    if (btnOpenCardsInv) btnOpenCardsInv.classList.remove('has-new-card');
  }

  function closeCardsInventory() {
    if (cardsInventoryOverlay) cardsInventoryOverlay.classList.add('hidden');
  }

  function toggleCardsInventory() {
    if (!cardsInventoryOverlay) return;
    if (cardsInventoryOverlay.classList.contains('hidden')) {
      openCardsInventory();
    } else {
      closeCardsInventory();
    }
  }

  function toggleGameMenu(forceClose = false) {
    if (!gameMenuDropdown) return;
    if (forceClose || !gameMenuDropdown.classList.contains('hidden')) {
      gameMenuDropdown.classList.add('hidden');
    } else {
      gameMenuDropdown.classList.remove('hidden');
    }
  }

  function triggerCardDraw(notifyIfFull = false) {
    if (gameVariant !== 'cards') return null;
    const drawn = deckManager.drawCard();
    if (drawn) {
      if (window.sounds) window.sounds.play('card_draw');
      showCardDrawAnnouncement();
      if (btnOpenCardsInv) btnOpenCardsInv.classList.add('has-new-card');
      renderCardsHand();
      showToast(`🎴 Получена карта: ${drawn.name}!`);
      return drawn;
    } else if (notifyIfFull) {
      showToast('🃏 Рука заполнена (максимум 4 карты).');
    }
    return null;
  }

  function showCardDrawAnnouncement() {
    cardDrawAnnouncement.classList.remove('hidden');
    setTimeout(() => {
      cardDrawAnnouncement.classList.add('hidden');
    }, 2400);
  }

  // --- Hearthstone-style Mana Engine ---
  function calculateMaxMana(turnCount) {
    if (!turnCount || turnCount <= 2) return 1;
    const mana = 2 + Math.floor((turnCount - 3) / 3);
    return Math.min(10, Math.max(1, mana));
  }

  function advanceTurnMana(nextColor) {
    if (gameVariant !== 'cards') return;
    const playerTurns = Math.floor(totalMovesCount / 2) + 1;
    const newMax = calculateMaxMana(playerTurns);

    if (nextColor === 'w') {
      const oldMax = manaWhite.max;
      manaWhite.turnCount = playerTurns;
      manaWhite.max = newMax;
      manaWhite.current = newMax;
      if (myColor === 'w' && deckManager) {
        deckManager.currentMana = newMax;
        deckManager.maxMana = newMax;
        deckManager.playerTurnCount = playerTurns;
      }
      if (opponentColor === 'w' && botDeckManager) {
        botDeckManager.currentMana = newMax;
        botDeckManager.maxMana = newMax;
        botDeckManager.playerTurnCount = playerTurns;
      }
      if (newMax > oldMax && (myColor === 'w' || mode === 'pass')) {
        showToast(`💎 Мана возросла до ${newMax} из 10!`, 3000);
      }
    } else {
      const oldMax = manaBlack.max;
      manaBlack.turnCount = playerTurns;
      manaBlack.max = newMax;
      manaBlack.current = newMax;
      if (myColor === 'b' && deckManager) {
        deckManager.currentMana = newMax;
        deckManager.maxMana = newMax;
        deckManager.playerTurnCount = playerTurns;
      }
      if (opponentColor === 'b' && botDeckManager) {
        botDeckManager.currentMana = newMax;
        botDeckManager.maxMana = newMax;
        botDeckManager.playerTurnCount = playerTurns;
      }
      if (newMax > oldMax && (myColor === 'b' || mode === 'pass')) {
        showToast(`💎 Мана возросла до ${newMax} из 10!`, 3000);
      }
    }

    updateManaDisplay();
    renderCardsHand();
  }

  function updateManaDisplay() {
    if (gameVariant !== 'cards') {
      if (playerManaTray) playerManaTray.classList.add('hidden');
      if (opponentManaTray) opponentManaTray.classList.add('hidden');
      if (hudManaBadge) hudManaBadge.classList.add('hidden');
      return;
    }

    if (playerManaTray) playerManaTray.classList.remove('hidden');
    if (opponentManaTray) opponentManaTray.classList.remove('hidden');
    if (hudManaBadge) hudManaBadge.classList.remove('hidden');

    const currentActiveColor = (gameVariant === 'cards') ? currentTurnPlayer : ((mode === 'bot' || mode === 'online') ? myColor : (game ? game.turn() : 'w'));
    const myMana = (mode === 'bot' || mode === 'online')
      ? (myColor === 'w' ? manaWhite : manaBlack)
      : (currentActiveColor === 'w' ? manaWhite : manaBlack);

    const oppMana = (mode === 'bot' || mode === 'online')
      ? (opponentColor === 'w' ? manaWhite : manaBlack)
      : (currentActiveColor === 'w' ? manaBlack : manaWhite);

    if (playerManaText) playerManaText.textContent = `${myMana.current}/${myMana.max}`;
    if (opponentManaText) opponentManaText.textContent = `${oppMana.current}/${oppMana.max}`;
    if (hudManaBadge) hudManaBadge.textContent = `💎 ${myMana.current}/${myMana.max}`;
    if (invManaVal) invManaVal.textContent = `${myMana.current} / ${myMana.max}`;

    renderManaCrystals(playerManaGems, myMana.current, myMana.max);
    renderManaCrystals(opponentManaGems, oppMana.current, oppMana.max);
  }

  function renderManaCrystals(container, current, max) {
    if (!container) return;
    let html = '';
    for (let i = 1; i <= max; i++) {
      const isFilled = i <= current;
      html += `<span class="mana-crystal-gem ${isFilled ? 'filled' : 'spent'}" title="${isFilled ? 'Доступная мана' : 'Потраченная мана'}"></span>`;
    }
    container.innerHTML = html;
  }

  // --- Left Card Play History Engine ---
  function recordCardHistory(card, casterColor, targetSquare) {
    if (gameVariant !== 'cards') return;
    const isPlayer = casterColor === myColor;
    const entry = {
      id: card.id,
      name: card.name,
      icon: card.icon || '🃏',
      manaCost: card.manaCost || 1,
      rarity: card.rarity || 'COMMON',
      category: card.category || 'magic',
      description: card.description || '',
      casterColor: casterColor,
      isPlayer: isPlayer,
      targetSquare: targetSquare || null,
      timestamp: Date.now()
    };
    cardPlayHistory.unshift(entry);
    if (cardPlayHistory.length > 5) {
      cardPlayHistory.pop();
    }
    renderCardHistory();
  }

  function renderCardHistory() {
    if (!cardHistorySidebar || !cardHistoryList) return;
    if (gameVariant !== 'cards') {
      cardHistorySidebar.classList.add('hidden');
      return;
    }
    cardHistorySidebar.classList.remove('hidden');
    cardHistoryList.innerHTML = '';

    if (cardPlayHistory.length === 0) {
      return;
    }

    let activeHistoryKey = null;
    let lastHistoryHoverTime = 0;

    const displayList = cardPlayHistory.slice(0, 4);
    displayList.forEach((entry, index) => {
      const itemEl = document.createElement('div');
      itemEl.className = `card-history-item ${entry.isPlayer ? 'caster-player' : 'caster-opponent'} rarity-${entry.rarity}`;
      itemEl.dataset.index = index;
      const entryKey = `${entry.timestamp}_${index}`;

      itemEl.innerHTML = `
        <div class="card-history-mana">💎${entry.manaCost}</div>
        <div class="card-history-icon">${entry.icon}</div>
        <div class="card-history-caster-dot ${entry.isPlayer ? 'caster-player' : 'caster-opponent'}">${entry.isPlayer ? 'Вы' : 'Враг'}</div>
      `;

      itemEl.addEventListener('mouseenter', () => {
        if (window.matchMedia && !window.matchMedia('(hover: hover)').matches) return;
        lastHistoryHoverTime = Date.now();
        activeHistoryKey = entryKey;
        showCardHistoryTooltip(entry, itemEl);
      });
      itemEl.addEventListener('mouseleave', () => {
        if (window.matchMedia && !window.matchMedia('(hover: hover)').matches) return;
        activeHistoryKey = null;
        hideCardHistoryTooltip();
      });
      itemEl.addEventListener('click', (e) => {
        e.stopPropagation();
        const isVisible = cardHistoryTooltip && !cardHistoryTooltip.classList.contains('hidden');
        // Prevent synthetic mouseenter+click double-toggle on touch/hybrid Android devices
        if (isVisible && activeHistoryKey === entryKey && (Date.now() - lastHistoryHoverTime) > 250) {
          activeHistoryKey = null;
          hideCardHistoryTooltip();
        } else {
          activeHistoryKey = entryKey;
          showCardHistoryTooltip(entry, itemEl);
        }
      });

      cardHistoryList.appendChild(itemEl);
    });
  }

  if (cardHistoryTooltip) {
    cardHistoryTooltip.addEventListener('click', (e) => {
      e.stopPropagation();
      hideCardHistoryTooltip();
    });
  }

  function showCardHistoryTooltip(entry, element) {
    if (!cardHistoryTooltip) return;
    if (chtName) chtName.textContent = entry.name;
    if (chtIcon) chtIcon.textContent = entry.icon;
    if (chtMana) chtMana.textContent = `💎 ${entry.manaCost}`;
    const rarityData = (typeof CARD_RARITIES !== 'undefined' && CARD_RARITIES[entry.rarity]) ? CARD_RARITIES[entry.rarity].name : entry.rarity;
    const catData = (typeof CARD_CATEGORIES !== 'undefined' && CARD_CATEGORIES[entry.category]) ? CARD_CATEGORIES[entry.category].name : 'Магия';
    if (chtRarityType) chtRarityType.textContent = `${rarityData} • ${catData}`;
    if (chtCaster) {
      chtCaster.textContent = entry.isPlayer ? '👑 Вы' : '👤 Соперник';
      chtCaster.className = `cht-caster-badge ${entry.isPlayer ? 'caster-player' : 'caster-opponent'}`;
    }
    if (chtDesc) chtDesc.textContent = entry.description;

    if (chtTarget) {
      if (entry.targetSquare) {
        chtTarget.textContent = `🎯 Цель: ${entry.targetSquare.toUpperCase()}`;
        chtTarget.classList.remove('hidden');
      } else {
        chtTarget.classList.add('hidden');
      }
    }

    if (window.innerWidth > 800 && element) {
      const rect = element.getBoundingClientRect();
      const parentRect = cardHistorySidebar.parentElement.getBoundingClientRect();
      cardHistoryTooltip.style.top = `${rect.top - parentRect.top + rect.height / 2}px`;
      cardHistoryTooltip.style.left = `${rect.right - parentRect.left + 12}px`;
      cardHistoryTooltip.style.position = 'absolute';
    } else {
      cardHistoryTooltip.style.top = '';
      cardHistoryTooltip.style.left = '';
      cardHistoryTooltip.style.position = '';
    }

    cardHistoryTooltip.classList.remove('hidden');
  }

  function hideCardHistoryTooltip() {
    if (cardHistoryTooltip) {
      cardHistoryTooltip.classList.add('hidden');
    }
  }

  document.addEventListener('click', (e) => {
    if (cardHistoryTooltip && !cardHistoryTooltip.classList.contains('hidden')) {
      if (!e.target.closest('#card-history-sidebar') && !e.target.closest('#card-history-tooltip')) {
        hideCardHistoryTooltip();
      }
    }
  });

  // --- Hearthstone Turn Timer & End Turn Engine ---
  function startTurnTimer(activeTurnColor) {
    stopTurnTimer();
    if (gameVariant !== 'cards') {
      if (turnTimerDock) turnTimerDock.classList.add('hidden');
      return;
    }
    if (turnTimerDock) turnTimerDock.classList.remove('hidden');

    turnTimerDuration = 60;
    turnTimerRemaining = 60;
    hasMovedThisTurn = false;

    updateTurnTimerUI(activeTurnColor);

    turnTimerInterval = setInterval(() => {
      if (game.game_over()) {
        stopTurnTimer();
        return;
      }

      turnTimerRemaining = Math.max(0, turnTimerRemaining - 1);
      const activeColor = (gameVariant === 'cards') ? currentTurnPlayer : game.turn();
      updateTurnTimerUI(activeColor);

      if (turnTimerRemaining <= 0) {
        stopTurnTimer();
        handleTurnTimeout();
      }
    }, 1000);
  }

  function stopTurnTimer() {
    if (turnTimerInterval) {
      clearInterval(turnTimerInterval);
      turnTimerInterval = null;
    }
  }

  function getPlayableMovesForTurn() {
    if (!game) return [];
    const raw = game.moves({ verbose: true });
    if (!boardUI || typeof boardUI._filterMovesByDecrees !== 'function') return raw;
    const bySquare = {};
    raw.forEach(m => {
      if (!bySquare[m.from]) bySquare[m.from] = [];
      bySquare[m.from].push(m);
    });
    const playable = [];
    Object.keys(bySquare).forEach(from => {
      playable.push(...boardUI._filterMovesByDecrees(bySquare[from], from));
    });
    return playable;
  }

  function updateTurnTimerUI(activeTurnColor) {
    if (!btnEndTurn || !endTurnTitle || !endTurnTimerVal) return;
    const activeColor = (gameVariant === 'cards') ? currentTurnPlayer : (activeTurnColor || (game ? game.turn() : 'w'));
    const isMyTurn = (mode === 'pass') ? true : (activeColor === myColor);

    endTurnTimerVal.textContent = `${turnTimerRemaining}с`;
    if (endTurnProgressFill) {
      const pct = Math.max(0, Math.min(100, (turnTimerRemaining / turnTimerDuration) * 100));
      endTurnProgressFill.style.width = `${pct}%`;
    }

    btnEndTurn.classList.toggle('warning', turnTimerRemaining <= 15);

    if (isMyTurn) {
      const mustMoveFirst = !hasMovedThisTurn && getPlayableMovesForTurn().length > 0;
      btnEndTurn.classList.remove('opponent-turn');
      btnEndTurn.classList.add('my-turn');
      btnEndTurn.classList.toggle('has-moved', !mustMoveFirst);
      btnEndTurn.classList.toggle('needs-move', mustMoveFirst);
      endTurnTitle.textContent = mustMoveFirst ? 'Сначала ход' : 'Завершить ход';
      btnEndTurn.style.cursor = mustMoveFirst ? 'not-allowed' : 'pointer';
      btnEndTurn.title = mustMoveFirst
        ? 'Нельзя пропустить ход — сначала походите фигурой на доске!'
        : 'Завершить текущий ход';
    } else {
      btnEndTurn.classList.remove('my-turn', 'has-moved', 'needs-move');
      btnEndTurn.classList.add('opponent-turn');
      endTurnTitle.textContent = 'Ход соперника';
      btnEndTurn.style.cursor = 'default';
      btnEndTurn.title = 'Ожидание хода соперника';
    }
  }

  function handleEndTurnClick() {
    if (gameVariant !== 'cards') return;
    if (game.game_over()) return;

    const currentTurn = (gameVariant === 'cards') ? currentTurnPlayer : game.turn();
    const isMyTurn = (mode === 'pass') ? true : (currentTurn === myColor);
    if (!isMyTurn) return;

    // Check if the ACTIVE player's OWN king is currently in check (not the opponent they just checked!)
    if (isColorKingInCheck(currentTurn)) {
      showToast('⚠️ Король под шахом! Сделайте ход для защиты короля!', 3500);
      if (window.sounds) window.sounds.play('illegal');
      return;
    }

    // Cannot skip turn without making a chess piece move first (unless genuinely zero playable moves exist)
    if (!hasMovedThisTurn && getPlayableMovesForTurn().length > 0) {
      showToast('♟️ Нельзя пропустить ход — сначала походите фигурой на доске!', 3500);
      if (window.sounds) window.sounds.play('illegal');
      if (btnEndTurn) {
        btnEndTurn.classList.remove('btn-shake');
        void btnEndTurn.offsetWidth;
        btnEndTurn.classList.add('btn-shake');
      }
      return;
    }

    finishPlayerTurn(false);
  }

  function handleTurnTimeout() {
    if (gameVariant !== 'cards') return;
    if (game.game_over()) return;

    const currentTurn = (gameVariant === 'cards') ? currentTurnPlayer : game.turn();
    const isMyTurn = (mode === 'pass') ? true : (currentTurn === myColor);

    if (isMyTurn) {
      if (isColorKingInCheck(currentTurn)) {
        showToast('⏱️ Время на ход истекло под шахом!');
        handleTimeout(currentTurn);
        return;
      }
      if (!hasMovedThisTurn) {
        const playable = getPlayableMovesForTurn();
        if (playable.length > 0) {
          const chosen = playable[Math.floor(Math.random() * playable.length)];
          const res = game.move(chosen);
          if (res) {
            if (boardUI) {
              boardUI.lastMove = { from: res.from, to: res.to };
              boardUI.render();
            }
            handleLocalMove(res);
            showToast('⏱️ Время на ход вышло — сделан случайный ход фигурой.');
            if (!game.game_over()) finishPlayerTurn(true);
            return;
          }
        }
      }
      showToast('⏱️ Время на ход вышло — ход завершён автоматически.');
      finishPlayerTurn(true);
    }
  }

  function finishPlayerTurn(isTimeout = false) {
    if (window.sounds) window.sounds.play('button_click');

    const justMovedColor = (gameVariant === 'cards') ? currentTurnPlayer : game.turn();
    const nextColor = justMovedColor === 'w' ? 'b' : 'w';

    // If player didn't make a chess piece move, check pending Doomsday & pass the turn in FEN
    if (!hasMovedThisTurn) {
      if (gameVariant === 'cards' && deckManager) {
        const oppDoom = deckManager.activeDecrees.find(d => d.id === 'doomsday' && d.owner !== justMovedColor && d.duration <= 1);
        if (oppDoom) {
          vaporizeDoomsdayPawn(justMovedColor);
        }
      }
      const parts = game.fen().split(' ');
      parts[1] = nextColor;
      parts[3] = '-';
      game.load(parts.join(' '));
      totalMovesCount++;
    }

    if (deckManager) {
      deckManager.tickTurn(justMovedColor, totalMovesCount, game);
    }

    hasMovedThisTurn = false;
    currentTurnPlayer = nextColor;

    // Hearthstone-style Turn Mana Progression for next player
    advanceTurnMana(nextColor);

    // Draw card every 3 full turns (every 6 half-moves)
    if (totalMovesCount % 6 === 0) {
      triggerCardDraw();
      if (botDeckManager) botDeckManager.drawCard();
    }

    renderCardsHand();
    renderActiveDecrees();
    updateTimerDisplay();
    updateCapturedPieces();
    if (boardUI) {
      boardUI.selectedSquare = null;
      boardUI.legalMoves = [];
      boardUI.render();
    }

    if (mode === 'online') {
      network.sendEndTurn(justMovedColor, game.fen());
    }

    // Check game over
    if (game.game_over()) {
      checkGameOver();
      return;
    }

    // Start timer for next player / bot
    startTurnTimer(nextColor);

    // Trigger Bot turn
    if (mode === 'bot' && nextColor === opponentColor) {
      executeBotTurnSequence();
    }
  }

  function executeBotTurnSequence() {
    setTimeout(() => {
      if (game.game_over()) {
        checkGameOver();
        return;
      }

      if (gameVariant === 'cards') {
        botAttemptCardPlay();
      }

      const botMove = bot.getBestMove(game, botDifficulty, gameVariant === 'cards' ? deckManager : null);
      if (botMove) {
        const res = game.move(botMove);
        if (res) {
          totalMovesCount++;
          boardUI.lastMove = { from: res.from, to: res.to };
          boardUI.render();

          // Clean up captured square effects (deadlyPoisons cleaned inside checkDecreePenalties)
          if (deckManager) {
            if (deckManager.frozenPieces && deckManager.frozenPieces[res.to]) delete deckManager.frozenPieces[res.to];
            if (deckManager.divineShields && deckManager.divineShields[res.to]) delete deckManager.divineShields[res.to];
            if (deckManager.ironGuards && deckManager.ironGuards[res.to]) delete deckManager.ironGuards[res.to];
            if (deckManager.polymorphedPieces && deckManager.polymorphedPieces[res.to]) delete deckManager.polymorphedPieces[res.to];
            if (deckManager.frostmournePieces && deckManager.frostmournePieces[res.to]) delete deckManager.frostmournePieces[res.to];
          }

          updateGameUI(res);
          checkDecreePenalties(res, opponentColor, totalMovesCount);

          if (deckManager && typeof deckManager.movePieceBuffs === 'function') {
            const pAfter = game.get(res.to);
            if (pAfter && pAfter.color === opponentColor) {
              deckManager.movePieceBuffs(res.from, res.to);
            }
          }
          if (boardUI) boardUI.render();

          if (res.captured) {
            window.sounds.play('capture');
          } else if (res.flags.includes('k') || res.flags.includes('q')) {
            window.sounds.play('castle');
          } else {
            window.sounds.play('move');
          }

          if (game.in_check()) {
            window.sounds.play('check');
          }
        }
      } else {
        if (!game.game_over()) {
          const parts = game.fen().split(' ');
          parts[1] = myColor;
          parts[3] = '-';
          game.load(parts.join(' '));
          totalMovesCount++;
        }
      }

      setTimeout(() => {
        finishBotTurn();
      }, 600);
    }, 600);
  }

  function finishBotTurn() {
    if (game.game_over()) {
      checkGameOver();
      return;
    }

    if (deckManager) {
      deckManager.tickTurn(opponentColor, totalMovesCount, game);
    }

    currentTurnPlayer = myColor;
    advanceTurnMana(myColor);

    if (totalMovesCount % 6 === 0) {
      triggerCardDraw();
      if (botDeckManager) botDeckManager.drawCard();
    }

    hasMovedThisTurn = false;
    startTurnTimer(myColor);

    renderCardsHand();
    renderActiveDecrees();
    updateTimerDisplay();
    updateCapturedPieces();
    if (boardUI) {
      boardUI.selectedSquare = null;
      boardUI.legalMoves = [];
      boardUI.render();
    }

    if (game.game_over()) {
      checkGameOver();
    }
  }

  if (btnEndTurn) {
    btnEndTurn.addEventListener('click', handleEndTurnClick);
  }

  function renderCardsHand() {
    applyMonetizationBoardAndPieces();
    const btnBotMulligan = document.getElementById('btn-bot-mulligan');
    if (gameVariant !== 'cards') {
      if (btnOpenCardsInv) btnOpenCardsInv.classList.add('hidden');
      if (hudNextCardTimer) hudNextCardTimer.classList.add('hidden');
      if (activeDecreesContainer) activeDecreesContainer.classList.add('hidden');
      if (btnBotMulligan) btnBotMulligan.classList.add('hidden');
      closeCardsInventory();
      return;
    }

    if (btnOpenCardsInv) btnOpenCardsInv.classList.remove('hidden');
    if (hudNextCardTimer) hudNextCardTimer.classList.remove('hidden');
    if (activeDecreesContainer) activeDecreesContainer.classList.remove('hidden');

    updateManaDisplay();

    const handLen = deckManager.hand.length;
    if (btnBotMulligan) {
      btnBotMulligan.classList.toggle('hidden', !(mode === 'bot' && !botMulliganUsed && !gameEnded && handLen > 0));
    }
    const movesTillNext = 3 - (Math.floor(totalMovesCount / 2) % 3);
    const turnsVal = movesTillNext === 0 ? 3 : movesTillNext;

    const activeColor = (gameVariant === 'cards') ? currentTurnPlayer : ((mode === 'online' || mode === 'bot') ? myColor : (game ? game.turn() : 'w'));
    const isMyTurn = (mode === 'pass') ? true : (activeColor === myColor);
    const activeMana = activeColor === 'w' ? manaWhite : manaBlack;

    if (hudCardsBadge) hudCardsBadge.textContent = `${handLen}/4`;
    if (invCardsCount) invCardsCount.textContent = handLen;
    if (invTurnsUntil) invTurnsUntil.textContent = turnsVal;
    if (btnOpenCardsInv) {
      btnOpenCardsInv.classList.toggle('has-playable-cards', handLen > 0 && isMyTurn && deckManager.hand.some(c => (c.manaCost || 1) <= activeMana.current));
    }
    if (hudNextCardTimer) {
      hudNextCardTimer.innerHTML = `Карта через: <strong>${turnsVal}</strong> х.`;
    }

    if (!inventoryCardsContainer) return;
    inventoryCardsContainer.innerHTML = '';

    if (handLen === 0) {
      inventoryCardsContainer.innerHTML = `
        <div class="inventory-empty-hint">
          <div class="inventory-empty-icon">🎴</div>
          <strong>Инвентарь заклинаний пуст</strong>
          <span>Следующая карта будет получена через ${turnsVal} хода.</span>
        </div>
      `;
      return;
    }

    deckManager.hand.forEach(card => {
      const cost = card.manaCost || 1;
      const canAfford = isMyTurn && (activeMana.current >= cost);
      const rarityData = CARD_RARITIES[card.rarity] || CARD_RARITIES.COMMON;
      const catData = (typeof CARD_CATEGORIES !== 'undefined' && CARD_CATEGORIES[card.category]) || { name: 'Магия', icon: '✨', color: '#818cf8' };
      const cardEl = document.createElement('div');
      cardEl.className = `hs-card rarity-${card.rarity.toLowerCase()}${canAfford ? '' : ' card-unaffordable'}`;
      cardEl.title = `${card.name}: ${card.description} (Стоимость: ${cost} маны)`;
      cardEl.style.setProperty('--card-bg', rarityData.bg);
      cardEl.style.setProperty('--card-border', rarityData.border);

      cardEl.innerHTML = `
        <div class="card-top-bar">
          <span class="card-mana" title="Стоимость: ${cost} маны">💎 ${cost}</span>
          <span class="card-category-badge" style="color: ${catData.color}" title="${catData.name}">${catData.icon}</span>
          <span class="card-type-tag">${card.type === 'decree' ? 'УКАЗ' : 'СПЕЛЛ'}</span>
        </div>
        <div class="card-art-box">
          <span class="card-icon">${card.icon}</span>
        </div>
        <div class="card-name">${card.name}</div>
        <div class="card-desc">${card.description}</div>
        <button class="btn-play-card" ${canAfford ? '' : 'disabled'}>${canAfford ? `Разыграть (💎 ${cost})` : (!isMyTurn ? 'Ход соперника' : `💎 Нужно ${cost}`)}</button>
      `;

      const btnPlay = cardEl.querySelector('.btn-play-card');
      const handlePlay = (e) => {
        if (e) e.stopPropagation();
        if (!isMyTurn) {
          showToast('Карты можно разыгрывать только в свой ход!');
          return;
        }
        if (!canAfford) {
          if (window.sounds) window.sounds.play('illegal');
          showToast(`💎 Недостаточно маны! Нужно ${cost}, у вас ${activeMana.current}`);
          return;
        }
        closeCardsInventory();
        initiateCardPlay(card);
      };

      btnPlay.addEventListener('click', handlePlay);
      cardEl.addEventListener('click', handlePlay);

      inventoryCardsContainer.appendChild(cardEl);
    });
  }

  function getPieceTypeName(code) {
    switch (code) {
      case 'p': return 'Пешки ♟️';
      case 'n': return 'Кони 🐎';
      case 'b': return 'Слоны ⛪';
      case 'r': return 'Ладьи 🏰';
      case 'q': return 'Ферзь 👑';
      case 'k': return 'Король 🛡️';
      default: return 'Фигура';
    }
  }

  function getDecreeDetailsForPerspective(d, isEnemy) {
    switch (d.id) {
      case 'curse_knight':
        return {
          target: isEnemy ? 'Ваши Кони 🐎' : 'Кони соперника 🐎',
          trigger: isEnemy ? 'Если ВЫ сделаете ход своим Конём' : 'Ход вражеским Конём',
          penalty: isEnemy ? 'Ваш Конь застынет во льду на 1 ход ❄️' : 'Конь соперника застынет во льду на 1 ход ❄️',
          shortDesc: isEnemy ? 'Если походите Конём ➔ ваш конь замёрзнет на 1 ход' : 'Ход конём врага ➔ конь замёрзнет на 1 ход',
          advice: isEnemy 
            ? 'Внимание! Если вы походите своим конём в течение следующих 2 ходов, он мгновенно застынет во льду и пропустит ход. Ходите пешками, слонами, ладьями или ферзём!' 
            : 'Этот указ наложен вами на соперника. Если он рискнёт походить конём, его конь замёрзнет!'
        };
      case 'curse_rook':
        return {
          target: isEnemy ? 'Ваши Ладьи 🏰' : 'Ладьи соперника 🏰',
          trigger: isEnemy ? 'Если ВЫ сделаете ход своей Ладьёй' : 'Ход вражеской Ладьёй',
          penalty: isEnemy ? 'Соперник получит +1 бонусную карту из колоды 🎁' : 'Вы берёте +1 бонусную карту из колоды 🎁',
          shortDesc: isEnemy ? 'Если походите Ладьёй ➔ соперник получит +1 карту' : 'Ход ладьёй врага ➔ вы получаете +1 карту',
          advice: isEnemy 
            ? 'Постарайтесь воздержаться от ходов ладьями следующие 2 хода, иначе соперник бесплатно получит новое заклинание!' 
            : 'Если соперник сдвинет ладью с места, вы мгновенно получите новую случайную карту.'
        };
      case 'curse_bishop':
        return {
          target: isEnemy ? 'Ваши Слоны ⛪' : 'Слоны соперника ⛪',
          trigger: isEnemy ? 'Любая попытка взятия фигуры вашим Слоном' : 'Попытка взятия Слоном соперника',
          penalty: isEnemy ? 'Запрет на взятия: ваши слоны ослеплены и не могут рубить' : 'Слоны соперника ослеплены и не могут рубить ваши фигуры',
          shortDesc: isEnemy ? 'Ваши Слоны ослеплены ➔ запрещены любые взятия фигур' : 'Слоны врага ослеплены ➔ не могут рубить фигуры',
          advice: isEnemy 
            ? 'Ваши слоны временно обезоружены: они могут ходить по диагоналям, но не могут брать фигуры. Для взятий используйте другие фигуры!' 
            : 'Слоны соперника ослеплены вашим указом и не могут угрожать вашим фигурам взятиями.'
        };
      case 'queen_burden':
        return {
          target: isEnemy ? 'Ваш Ферзь 👑' : 'Ферзь соперника 👑',
          trigger: isEnemy ? 'Попытка пойти Ферзём дальше чем на 2 клетки' : 'Ход Ферзём соперника дальше 2 клеток',
          penalty: isEnemy ? 'Ход блокируется: дальность ферзя урезана до 2 клеток' : 'Дальность ферзя соперника ограничена максимум 2 клетками',
          shortDesc: isEnemy ? 'Ваш Ферзь перегружен ➔ ходит максимум на 2 клетки' : 'Ферзь врага замедлен ➔ ходит максимум на 2 клетки',
          advice: isEnemy 
            ? 'Тяжесть короны сковала вашего ферзя: он не может совершать дальние ходы через всю доску. Планируйте маневры на 1-2 клетки.' 
            : 'Ферзь противника перегружен и не может совершать резкие дальнобойные выпады.'
        };
      case 'tax_castle':
        return {
          target: isEnemy ? 'Ваша Рокировка 🛡️' : 'Рокировка соперника 🛡️',
          trigger: isEnemy ? 'Если ВЫ совершите любую рокировку' : 'Любая рокировка соперника',
          penalty: isEnemy ? 'Ваш Король застынет во льду на 1 ход ❄️' : 'Король соперника застынет во льду на 1 ход ❄️',
          shortDesc: isEnemy ? 'Если сделаете рокировку ➔ ваш Король замёрзнет на 1 ход' : 'Если враг рокируется ➔ его Король замёрзнет на 1 ход',
          advice: isEnemy 
            ? 'Не делайте рокировку сейчас! Если вы рокируетесь, ваш король мгновенно покроется льдом и станет лёгкой мишенью для атаки соперника.' 
            : 'Если соперник попытается увести короля в рокировку, он сам запрет его во льду.'
        };
      case 'blood_tribute':
        return {
          target: isEnemy ? 'Любые ваши взятия фигур ⚔️' : 'Любые взятия ваших фигур ⚔️',
          trigger: isEnemy ? 'Если ВЫ срубите любую фигуру соперника' : 'Соперник сбивает вашу фигуру',
          penalty: isEnemy ? 'Ваша атаковавшая фигура застынет во льду на 1 ход ❄️' : 'Атаковавшая фигура соперника застынет во льду на 1 ход ❄️',
          shortDesc: isEnemy ? 'Если срубите фигуру врага ➔ ваша фигура замёрзнет на 1 ход' : 'Враг рубит вашу фигуру ➔ его фигура замёрзнет на 1 ход',
          advice: isEnemy 
            ? 'Осторожно! Если вы возьмёте фигуру соперника, нападавшая фигура покроется льдом. Рубите только в крайнем случае или ради мата!' 
            : 'Соперник заплатит заморозкой за каждую взятую вашу фигуру. Отличная защита ваших позиций!'
        };
      case 'forbidden_square':
        return {
          target: isEnemy ? 'Проклятая клетка ☠️' : 'Заминированная клетка ☠️',
          trigger: isEnemy ? 'Если ваша фигура наступит на проклятую клетку' : 'Вражеская фигура наступает на клетку',
          penalty: isEnemy ? 'Ваша фигура застынет во льду на 1 ход ❄️' : 'Фигура соперника застынет во льду на 1 ход ❄️',
          shortDesc: isEnemy ? 'Если наступите на метку ➔ ваша фигура замёрзнет' : 'Враг наступает на метку ➔ замёрзнет на 1 ход',
          advice: isEnemy ? 'Не ставьте свои фигуры на эту клетку, иначе они замёрзнут!' : 'Клетка заминирована вами. Противник замёрзнет, если рискнёт наступить.'
        };
      case 'explosive_trap':
        return {
          target: isEnemy ? 'Территория соперника 💣' : 'Ваша половина доски 💣',
          trigger: isEnemy ? 'Если ВЫ шагнёте фигурой на половину поля соперника' : 'Ход соперника на вашу половину доски',
          penalty: isEnemy ? 'Ваша атакующая фигура застынет во льду на 1 ход ❄️' : 'Атакующая фигура соперника застынет во льду на 1 ход ❄️',
          shortDesc: isEnemy ? 'Шаг на территорию врага ➔ фигура замёрзнет' : 'Враг наступает на вашу половину ➔ замёрзнет',
          advice: isEnemy ? 'Осторожно! На стороне соперника заложена взрывная ловушка. Любой пересёкший середину доски боец замёрзнет!' : 'Ловушка сработает, как только враг попытается войти на вашу половину поля.'
        };
      case 'gravity_well':
        return {
          target: isEnemy ? 'Центр доски (d4, d5, e4, e5) 🕳️' : 'Центр доски 🕳️',
          trigger: isEnemy ? 'Если ВЫ пойдёте фигурой в центр' : 'Ход соперника в центр',
          penalty: isEnemy ? 'Ваша фигура застынет во льду на 1 ход ❄️' : 'Фигура соперника застынет во льду на 1 ход ❄️',
          shortDesc: isEnemy ? 'Ход в центр ➔ фигура затянется в воронку' : 'Враг идёт в центр ➔ замёрзнет в воронке',
          advice: isEnemy ? 'Не ходите в центральные клетки (d4, d5, e4, e5), иначе фигура застынет во льду!' : 'Центр заблокирован гравитационной воронкой.'
        };
      case 'curse_greed':
        return {
          target: isEnemy ? 'Взятие чужих пешек 💰' : 'Защита ваших пешек 💰',
          trigger: isEnemy ? 'Если ВЫ срубите пешку соперника' : 'Соперник рубит вашу пешку',
          penalty: isEnemy ? 'Вы теряете 1 карту из руки, а соперник берёт +1 карту' : 'Враг теряет карту, а вы берёте +1 карту',
          shortDesc: isEnemy ? 'Взятие пешки ➔ потеря карты из руки' : 'Враг берет пешку ➔ теряет карту, вы берёте +1',
          advice: isEnemy ? 'Не рубите пешки соперника следующие 2-3 хода, иначе потеряете ценную карту из руки!' : 'Если враг позарится на ваши пешки, он заплатит сбросом карты.'
        };
      case 'counterspell':
        return {
          target: isEnemy ? 'Ваше следующее заклинание 🔮' : 'Заклинание соперника 🔮',
          trigger: isEnemy ? 'Розыгрыш вами любого заклинания' : 'Розыгрыш соперником заклинания',
          penalty: isEnemy ? 'Ваше заклинание полностью отменяется!' : 'Заклинание соперника отменяется!',
          shortDesc: isEnemy ? 'Следующее заклинание будет отменено ➔ Антимагия' : 'Секрет: заклинание врага будет нейтрализовано',
          advice: isEnemy ? 'Внимание! Соперник поставил Антимагическую Сферу: используйте дешёвое заклинание, чтобы снять секрет!' : 'Следующее заклинание противника обратится в ничто.'
        };
      case 'spell_reflect':
        return {
          target: isEnemy ? 'Ваше следующее заклинание 🔮' : 'Заклинание соперника 🔮',
          trigger: isEnemy ? 'Розыгрыш вами любого заклинания' : 'Розыгрыш соперником заклинания',
          penalty: isEnemy ? 'Ваше заклинание отменится, а соперник возьмёт +1 карту!' : 'Заклинание соперника отменится, вы берёте +1 карту!',
          shortDesc: isEnemy ? 'Заклинание будет отражено ➔ соперник возьмёт карту' : 'Секрет: заклинание врага отразится с добором',
          advice: isEnemy ? 'Осторожно! Соперник подготовил Отражающий Щит: заклинание будет украдено!' : 'Следующее заклинание противника будет отражено и принесёт вам карту.'
        };
      case 'ice_barrier':
        return {
          target: isEnemy ? 'Ваш атакующий шах ❄️' : 'Шах от соперника ❄️',
          trigger: isEnemy ? 'Если ВЫ объявите шах королю' : 'Объявление шаха соперником',
          penalty: isEnemy ? 'Атакующая фигура мгновенно застынет во льду на 1 ход' : 'Атакующая фигура соперника застынет во льду на 1 ход',
          shortDesc: isEnemy ? 'Шах королю ➔ ваша фигура замёрзнет' : 'Шах от врага ➔ атакующая фигура замёрзнет',
          advice: isEnemy ? 'Если вы объявите шах, фигура замёрзнет во льду!' : 'Любой дерзкий шах со стороны врага будет заморожен.'
        };
      case 'doomsday':
        return {
          target: isEnemy ? 'Ваша пассивность ⏳' : 'Пассивность соперника ⏳',
          trigger: isEnemy ? 'Если за 2 хода вы не сделаете взятие фигуры' : 'Ход соперника без взятий',
          penalty: isEnemy ? 'Одна из ваших пешек исчезнет с доски!' : 'Вражеская пешка будет уничтожена!',
          shortDesc: isEnemy ? 'Ход без взятий ➔ потеря пешки' : 'Враг не рубит ➔ теряет пешку',
          advice: isEnemy ? 'Срочно сделайте взятие фигуры, иначе Судный День уничтожит вашу пешку!' : 'Если враг откажется от разменов, его пешка обратится в прах.'
        };
      default:
        return {
          target: isEnemy ? 'Ваши фигуры' : 'Фигуры соперника',
          trigger: isEnemy ? 'Если вы нарушите условие проклятия' : (d.card.trigger || d.card.description),
          penalty: d.card.penalty || 'Штрафной эффект',
          shortDesc: isEnemy ? `Штраф за нарушение: ${d.card.penalty || ''}` : `${d.card.trigger || ''} ➔ ${d.card.penalty || ''}`,
          advice: isEnemy ? 'Внимательно следите за правилами этого проклятия!' : 'Этот указ наложен вами.'
        };
    }
  }

  function getAllActiveEffects() {
    if (!deckManager || gameVariant !== 'cards') return [];
    const list = [];

    // 1. Decrees & Curses (Perspective-Tailored)
    if (deckManager.activeDecrees && deckManager.activeDecrees.length > 0) {
      deckManager.activeDecrees.forEach(d => {
        if (!d || d.duration <= 0 || d.state === 'EXPIRED') return;
        const isEnemy = d.owner !== myColor;
        const details = getDecreeDetailsForPerspective(d, isEnemy);
        const stateBadge = d.state === 'APPLIED' ? '✨ Только наложен' : (d.state === 'TICKING' ? '⏳ Тикает' : '🟢 Есть эффект');

        list.push({
          id: 'decree_' + (d.instanceId || d.id),
          name: d.name,
          icon: d.icon || '⚡',
          category: isEnemy ? 'enemy_decree' : 'my_decree',
          badgeText: isEnemy ? '⚠️ ВРАЖЕСКОЕ ПРОКЛЯТИЕ' : '🛡️ ВАШ УКАЗ',
          owner: d.owner,
          turns: d.duration,
          state: d.state || 'ACTIVE',
          stateBadge: stateBadge,
          target: details.target,
          trigger: details.trigger,
          penalty: details.penalty,
          shortDesc: details.shortDesc,
          advice: details.advice
        });
      });
    }

    // 2. Frozen Pieces (Perspective-Tailored)
    if (deckManager.frozenPieces) {
      for (const sq in deckManager.frozenPieces) {
        const fp = deckManager.frozenPieces[sq];
        const pieceOnSq = boardUI ? boardUI.getPieceAt(sq) : null;
        const isMyPiece = pieceOnSq ? pieceOnSq.color === myColor : fp.color === myColor;
        const pieceColorName = fp.color === 'w' ? 'Белая' : 'Чёрная';
        const pName = pieceOnSq ? getPieceTypeName(pieceOnSq.type) : 'Фигура';
        const stateBadge = fp.state === 'APPLIED' ? '✨ Только наложен' : (fp.state === 'TICKING' ? '⏳ Тикает' : '🟢 Есть эффект');

        list.push({
          id: 'frozen_' + sq,
          name: `Ледяная Окова (${sq.toUpperCase()})`,
          icon: '❄️',
          category: isMyPiece ? 'my_frozen' : 'enemy_frozen',
          badgeText: isMyPiece ? '❄️ ВАША ФИГУРА ЗАМОРОЖЕНА' : '❄️ ФИГУРА ВРАГА ЗАМОРОЖЕНА',
          owner: fp.color,
          turns: fp.turns,
          state: fp.state || 'ACTIVE',
          stateBadge: stateBadge,
          target: isMyPiece ? `Ваш(а) ${pName} на клетке ${sq.toUpperCase()}` : `Вражеский ${pName} на клетке ${sq.toUpperCase()}`,
          trigger: isMyPiece ? 'Любая попытка совершить ход этой фигурой' : 'Попытка соперника сделать ход этой фигурой',
          penalty: isMyPiece ? 'Ваша фигура скована магическим льдом и не может перемещаться или рубить' : 'Фигура соперника скована магическим льдом и не может ходить',
          shortDesc: isMyPiece ? `Ваша фигура парализована льдом на ${fp.turns} ход(а)` : `Фигура соперника парализована льдом на ${fp.turns} ход(а)`,
          advice: isMyPiece
            ? `Фигура полностью обездвижена ещё ${fp.turns} ход(а). Прикрывайте её соседними фигурами до оттаивания!`
            : `Фигура соперника выведена из строя на ${fp.turns} ход(а). Используйте этот момент для прорыва!`
        });
      }
    }

    // 3. Forbidden Squares (Black Mark / Traps)
    if (deckManager.forbiddenSquares) {
      for (const sq in deckManager.forbiddenSquares) {
        const fs = deckManager.forbiddenSquares[sq];
        const isMyTrap = fs.byPlayer === myColor;
        const stateBadge = fs.state === 'APPLIED' ? '✨ Только наложен' : (fs.state === 'TICKING' ? '⏳ Тикает' : '🟢 Есть эффект');

        list.push({
          id: 'trap_' + sq,
          name: `Чёрная Метка (${sq.toUpperCase()})`,
          icon: '☠️',
          category: isMyTrap ? 'my_trap' : 'enemy_trap',
          badgeText: isMyTrap ? '☠️ ВАША ЛОВУШКА' : '⚠️ ВРАЖЕСКАЯ ЛОВУШКА',
          owner: fs.byPlayer,
          turns: fs.turns,
          state: fs.state || 'ACTIVE',
          stateBadge: stateBadge,
          target: isMyTrap ? `Клетка ${sq.toUpperCase()} (заминирована вами)` : `Проклятая клетка ${sq.toUpperCase()} (ловушка соперника)`,
          trigger: isMyTrap ? `Фигура соперника наступает на клетку ${sq.toUpperCase()}` : `Если ВАША фигура наступит на клетку ${sq.toUpperCase()}`,
          penalty: isMyTrap ? 'Фигура соперника мгновенно застынет во льду на 1 ход' : 'Ваша наступившая фигура мгновенно застынет во льду на 1 ход ❄️',
          shortDesc: isMyTrap ? `Если враг наступит на ${sq.toUpperCase()} ➔ он замёрзнет` : `Если вы наступите на ${sq.toUpperCase()} ➔ фигура замёрзнет`,
          advice: isMyTrap
            ? 'Клетка заминирована вами. Если враг ступит на неё, он немедленно покроется льдом!'
            : `Осторожно! Не ставьте свои фигуры на клетку ${sq.toUpperCase()}, иначе они замёрзнут!`
        });
      }
    }

    // 4. Smoke Screen Area
    if (deckManager.smokeArea && deckManager.smokeArea.turns > 0) {
      const sa = deckManager.smokeArea;
      const stateBadge = sa.state === 'APPLIED' ? '✨ Только наложен' : (sa.state === 'TICKING' ? '⏳ Тикает' : '🟢 Есть эффект');
      list.push({
        id: 'smoke_area',
        name: 'Густой Туман',
        icon: '🌫️',
        category: 'neutral_field',
        badgeText: '🌫️ ПОЛЕВОЙ ЭФФЕКТ',
        owner: null,
        turns: sa.turns,
        state: sa.state || 'ACTIVE',
        stateBadge: stateBadge,
        target: `Область клеток: ${sa.squares.map(s => s.toUpperCase()).join(', ')}`,
        trigger: 'Попытка взять фигуру внутри тумана',
        penalty: 'Взятия фигур в этой области заблокированы магической пеленой',
        shortDesc: 'В области тумана запрещены любые взятия фигур',
        advice: 'В тумане никто не может рубить фигуры. Используйте эту область как надёжное укрытие!'
      });
    }

    // 5. King's Shield
    if (deckManager.kingsShield) {
      ['w', 'b'].forEach(col => {
        if (deckManager.kingsShield[col] > 0) {
          const isMyShield = col === myColor;
          const kData = deckManager.kingsShieldData ? deckManager.kingsShieldData[col] : null;
          const stateBadge = (kData && kData.state === 'APPLIED') ? '✨ Только наложен' : ((kData && kData.state === 'TICKING') ? '⏳ Тикает' : '🟢 Есть эффект');
          list.push({
            id: 'shield_' + col,
            name: isMyShield ? 'Аура Стойкости Короля' : 'Вражеский Щит Короля',
            icon: '🛡️',
            category: isMyShield ? 'my_buff' : 'enemy_buff',
            badgeText: isMyShield ? '🛡️ ВАШ БАФФ' : '🛡️ БАФФ СОПЕРНИКА',
            owner: col,
            turns: deckManager.kingsShield[col],
            state: kData ? kData.state : 'ACTIVE',
            stateBadge: stateBadge,
            target: isMyShield ? 'Ваш Король 👑' : 'Король соперника 👑',
            trigger: isMyShield ? 'Попытка шаха от коней или пешек соперника' : 'Попытка шаха от ваших коней или пешек',
            penalty: isMyShield ? 'Шахи от лёгких фигур полностью игнорируются' : 'Шахи лёгкими фигурами заблокированы аурой',
            shortDesc: isMyShield ? 'Ваш Король защищен от шахов пешек и коней' : 'Король врага защищен от шахов пешек и коней',
            advice: isMyShield
              ? 'Ваш король неуязвим к шахам от пешек и коней. Можете атаковать без опаски!'
              : 'Не пытайтесь шаховать короля соперника конями или пешками — атакуйте тяжёлыми фигурами.'
          });
        }
      });
    }

    // 6. Fire Trails
    if (deckManager.fireTrails) {
      for (const sq in deckManager.fireTrails) {
        const ft = deckManager.fireTrails[sq];
        const isMyFire = ft.color === myColor;
        const stateBadge = ft.state === 'APPLIED' ? '✨ Только наложен' : (ft.state === 'TICKING' ? '⏳ Тикает' : '🟢 Есть эффект');
        list.push({
          id: 'fire_' + sq,
          name: `Огненный След (${sq.toUpperCase()})`,
          icon: '🔥',
          category: isMyFire ? 'my_trap' : 'enemy_trap',
          badgeText: isMyFire ? '🔥 ВАШ ОГОНЬ' : '⚠️ ВРАЖЕСКИЙ ОГОНЬ',
          owner: ft.color,
          turns: ft.turns,
          state: ft.state || 'ACTIVE',
          stateBadge: stateBadge,
          target: `Клетка ${sq.toUpperCase()} в огне`,
          trigger: isMyFire ? 'Враг наступает на горящую клетку' : 'Если ВЫ наступите на горящую клетку',
          penalty: 'Любая фигура (кроме короля) мгновенно сгорает дотла!',
          shortDesc: isMyFire ? `Клетка ${sq.toUpperCase()} горит ➔ враг сгорит` : `Клетка ${sq.toUpperCase()} горит ➔ вы сгорите`,
          advice: isMyFire ? 'Огонь заблокировал клетку для врага.' : `Опасно! Клетка ${sq.toUpperCase()} охвачена пламенем!`
        });
      }
    }

    // 7. Piece Buffs (Divine Shields, Iron Guards, Deadly Poisons, Frostmourne, Polymorph)
    if (deckManager.divineShields) {
      for (const sq in deckManager.divineShields) {
        const ds = deckManager.divineShields[sq];
        if (!ds || ds.turns <= 0) continue;
        const isMy = ds.color === myColor;
        list.push({
          id: 'ds_' + sq,
          name: `Божественный Щит (${sq.toUpperCase()})`,
          icon: '🛡️',
          category: isMy ? 'my_buff' : 'enemy_buff',
          badgeText: isMy ? '🛡️ ВАШ ЩИТ' : '🛡️ ЩИТ ВРАГА',
          owner: ds.color,
          turns: ds.turns,
          state: ds.state || 'ACTIVE',
          stateBadge: ds.state === 'APPLIED' ? '✨ Только наложен' : '🟢 Есть эффект',
          target: `Фигура на клетке ${sq.toUpperCase()}`,
          trigger: 'Попытка взятия этой фигуры',
          penalty: 'Фигура неуязвима к любым взятиям',
          shortDesc: `Фигуру на ${sq.toUpperCase()} нельзя срубить`,
          advice: isMy ? 'Смело выводите защищённую фигуру вперёд!' : 'Подождите спадания щита или снимите его очищением.'
        });
      }
    }

    if (deckManager.ironGuards) {
      for (const sq in deckManager.ironGuards) {
        const ig = deckManager.ironGuards[sq];
        if (!ig || ig.turns <= 0) continue;
        const isMy = ig.color === myColor;
        list.push({
          id: 'ig_' + sq,
          name: `Железный Панцирь (${sq.toUpperCase()})`,
          icon: '⚙️',
          category: isMy ? 'my_buff' : 'enemy_buff',
          badgeText: isMy ? '⚙️ ВАША БРОНЯ' : '⚙️ БРОНЯ ВРАГА',
          owner: ig.color,
          turns: ig.turns,
          state: ig.state || 'ACTIVE',
          stateBadge: ig.state === 'APPLIED' ? '✨ Только наложен' : '🟢 Есть эффект',
          target: `Фигура на клетке ${sq.toUpperCase()}`,
          trigger: 'Попытка заморозки или оглушения',
          penalty: 'Полный иммунитет ко льду',
          shortDesc: `Иммунитет ко льду на ${sq.toUpperCase()}`,
          advice: 'Эту фигуру нельзя заморозить.'
        });
      }
    }

    if (deckManager.deadlyPoisons) {
      for (const sq in deckManager.deadlyPoisons) {
        const dp = deckManager.deadlyPoisons[sq];
        if (!dp || dp.turns <= 0) continue;
        const isMy = dp.color === myColor;
        list.push({
          id: 'poison_' + sq,
          name: `Смертельный Яд (${sq.toUpperCase()})`,
          icon: '🧪',
          category: isMy ? 'my_trap' : 'enemy_trap',
          badgeText: isMy ? '🧪 ВАШ ЯД' : '⚠️ ЯДОВИТАЯ ПЕШКА',
          owner: dp.color,
          turns: dp.turns,
          state: dp.state || 'ACTIVE',
          stateBadge: dp.state === 'APPLIED' ? '✨ Только наложен' : '🟢 Есть эффект',
          target: `Пешка на клетке ${sq.toUpperCase()}`,
          trigger: isMy ? 'Враг рубит вашу ядовитую пешку' : 'Если ВЫ срубите эту пешку',
          penalty: 'Нападавшая фигура мгновенно погибает от яда!',
          shortDesc: `Взятие пешки на ${sq.toUpperCase()} убьёт атакующего`,
          advice: isMy ? 'Приманка смертельна для вражеских фигур.' : 'Не берите эту пешку ценной фигурой!'
        });
      }
    }

    if (deckManager.frostmournePieces) {
      for (const sq in deckManager.frostmournePieces) {
        const fm = deckManager.frostmournePieces[sq];
        if (!fm || fm.turns <= 0) continue;
        const isMy = fm.color === myColor;
        list.push({
          id: 'fm_' + sq,
          name: `Ледяная Скорбь (${sq.toUpperCase()})`,
          icon: '🗡️',
          category: isMy ? 'my_buff' : 'enemy_buff',
          badgeText: isMy ? '🗡️ ЧАРЫ КЛИНКА' : '🗡️ КЛИНОК ВРАГА',
          owner: fm.color,
          turns: fm.turns,
          state: fm.state || 'ACTIVE',
          stateBadge: fm.state === 'APPLIED' ? '✨ Только наложен' : '🟢 Есть эффект',
          target: `Фигура на клетке ${sq.toUpperCase()}`,
          trigger: 'При взятии фигуры противника',
          penalty: 'Замораживает все соседние фигуры вокруг цели на 1 ход',
          shortDesc: `Взятие зачарованной фигурой заморозит соседей`,
          advice: 'Используйте зачарованную фигуру для прорыва в скопление врагов!'
        });
      }
    }

    if (deckManager.polymorphedPieces) {
      for (const sq in deckManager.polymorphedPieces) {
        const pm = deckManager.polymorphedPieces[sq];
        if (!pm || pm.turns <= 0) continue;
        const isMy = pm.color === myColor;
        list.push({
          id: 'poly_' + sq,
          name: `Лягушка (${sq.toUpperCase()})`,
          icon: '🐸',
          category: isMy ? 'enemy_decree' : 'my_buff',
          badgeText: '🐸 ПРЕВРАЩЕНИЕ',
          owner: pm.color,
          turns: pm.turns,
          state: pm.state || 'ACTIVE',
          stateBadge: pm.state === 'APPLIED' ? '✨ Только наложен' : '🟢 Есть эффект',
          target: `Фигура на клетке ${sq.toUpperCase()}`,
          trigger: 'До истечения 2 ходов',
          penalty: 'Временно обращена в пешку; затем восстановится',
          shortDesc: `Офицер обращён в пешку (${pm.turns}х)`,
          advice: 'Уязвима в форме пешки, пока действует заклинание!'
        });
      }
    }

    return list;
  }

  function openEffectDetailsModal(effect, allEffects = null) {
    if (!effectDetailsModal) return;
    if (!allEffects) allEffects = getAllActiveEffects();

    // Theme dialog border/shadow based on effect category
    if (effectModalDialog) {
      effectModalDialog.classList.remove('modal-enemy', 'modal-freeze', 'modal-trap');
      if (effect.category && effect.category.includes('enemy')) {
        effectModalDialog.classList.add('modal-enemy');
      } else if (effect.category && effect.category.includes('frozen')) {
        effectModalDialog.classList.add('modal-freeze');
      } else if (effect.category && effect.category.includes('trap')) {
        effectModalDialog.classList.add('modal-trap');
      }
    }

    // Populate switcher tabs if more than 1 active effect
    if (effectModalTabs) {
      if (allEffects.length > 1) {
        effectModalTabs.classList.remove('hidden');
        effectModalTabs.innerHTML = '';
        allEffects.forEach(eff => {
          const tab = document.createElement('button');
          const isEnemy = eff.category && eff.category.includes('enemy');
          const isFrozen = eff.category && eff.category.includes('frozen');
          tab.className = `effect-tab-pill ${eff.id === effect.id ? 'active' : ''} ${isEnemy ? 'tab-enemy' : (isFrozen ? 'tab-freeze' : '')}`;
          tab.innerHTML = `<span>${eff.icon}</span> <span>${eff.name}</span>`;
          tab.addEventListener('click', () => {
            openEffectDetailsModal(eff, allEffects);
          });
          effectModalTabs.appendChild(tab);
        });
      } else {
        effectModalTabs.classList.add('hidden');
        effectModalTabs.innerHTML = '';
      }
    }

    if (effectModalIcon) effectModalIcon.textContent = effect.icon || '⚡';
    if (effectModalBadge) effectModalBadge.textContent = effect.badgeText || 'АКТИВНЫЙ ЭФФЕКТ';
    if (effectModalTitle) effectModalTitle.textContent = effect.name || 'Эффект';
    const turnWord = effect.turns === 1 ? 'ход' : (effect.turns < 5 ? 'хода' : 'ходов');
    const stateBadgeText = effect.stateBadge || '🟢 Есть эффект';
    if (effectModalTurns) effectModalTurns.textContent = `${effect.turns} ${turnWord} • ${stateBadgeText}`;
    if (effectModalTarget) effectModalTarget.textContent = effect.target || 'Фигуры на доске';
    if (effectModalTrigger) effectModalTrigger.textContent = effect.trigger || 'Особое условие';
    if (effectModalPenalty) effectModalPenalty.textContent = effect.penalty || 'Штрафной эффект';
    if (effectModalAdvice) effectModalAdvice.textContent = effect.advice || 'Внимательно следите за позицией на доске.';

    effectDetailsModal.classList.remove('hidden');
  }

  function closeEffectDetailsModal() {
    if (effectDetailsModal) effectDetailsModal.classList.add('hidden');
  }

  function renderActiveDecrees() {
    if (gameVariant !== 'cards') {
      if (btnOpenEffectsModal) btnOpenEffectsModal.classList.add('hidden');
      if (activeEffectsTicker) activeEffectsTicker.classList.add('hidden');
      if (sidebarEffectsCount) sidebarEffectsCount.classList.add('hidden');
      return;
    }

    const allEffects = getAllActiveEffects();

    // 1. Update Top HUD Button & Badge
    if (btnOpenEffectsModal && hudEffectsBadge) {
      if (allEffects.length > 0) {
        btnOpenEffectsModal.classList.remove('hidden');
        hudEffectsBadge.textContent = allEffects.length;
        const hasEnemyCurse = allEffects.some(e => e.category && e.category.includes('enemy'));
        btnOpenEffectsModal.classList.toggle('has-enemy-curse', hasEnemyCurse);
      } else {
        btnOpenEffectsModal.classList.add('hidden');
      }
    }

    // 2. Update Top Active Effects Ticker above Board
    if (activeEffectsTicker) {
      if (allEffects.length > 0) {
        activeEffectsTicker.classList.remove('hidden');
        activeEffectsTicker.innerHTML = '';
        allEffects.forEach(eff => {
          const chip = document.createElement('div');
          const isEnemy = eff.category && eff.category.includes('enemy');
          const isFrozen = eff.category && eff.category.includes('frozen');
          const isTrap = eff.category && eff.category.includes('trap');
          const isFriendly = eff.category && (eff.category.includes('my') || eff.category.includes('friendly'));

          let chipClass = 'chip-neutral';
          if (isEnemy) chipClass = 'chip-enemy';
          else if (isFrozen) chipClass = 'chip-freeze';
          else if (isTrap) chipClass = 'chip-trap';
          else if (isFriendly) chipClass = 'chip-friendly';

          chip.className = `ticker-chip ${chipClass}`;
          chip.title = `${eff.name}: нажмите для описания`;
          chip.innerHTML = `
            <span class="chip-icon">${eff.icon}</span>
            <span class="chip-title">${eff.name}</span>
            <span class="chip-turns">⏳ ${eff.turns}х</span>
            <span class="chip-info-btn">🔍</span>
          `;
          chip.addEventListener('click', () => {
            openEffectDetailsModal(eff, allEffects);
          });
          activeEffectsTicker.appendChild(chip);
        });
      } else {
        activeEffectsTicker.classList.add('hidden');
        activeEffectsTicker.innerHTML = '';
      }
    }

    // 3. Update Sidebar Active Effects Container
    if (sidebarEffectsCount) {
      if (allEffects.length > 0) {
        sidebarEffectsCount.classList.remove('hidden');
        sidebarEffectsCount.textContent = allEffects.length;
      } else {
        sidebarEffectsCount.classList.add('hidden');
      }
    }

    if (activeDecreesList) {
      activeDecreesList.innerHTML = '';
      if (allEffects.length === 0) {
        activeDecreesList.innerHTML = `
          <div class="no-decrees-hint">
            <span class="no-decrees-icon">🛡️</span>
            <span>Нет активных проклятий и указов. Все фигуры подчиняются классическим правилам.</span>
          </div>
        `;
        return;
      }

      allEffects.forEach(eff => {
        const isEnemy = eff.category && eff.category.includes('enemy');
        const isFrozen = eff.category && eff.category.includes('frozen');
        const isTrap = eff.category && eff.category.includes('trap');
        const isFriendly = eff.category && (eff.category.includes('my') || eff.category.includes('friendly'));

        let stripClass = 'strip-neutral';
        if (isEnemy) stripClass = 'strip-enemy';
        else if (isFrozen) stripClass = 'strip-freeze';
        else if (isTrap) stripClass = 'strip-trap';
        else if (isFriendly) stripClass = 'strip-friendly';

        const strip = document.createElement('div');
        strip.className = `effect-strip ${stripClass}`;
        strip.title = `Нажмите для подробного описания`;
        strip.innerHTML = `
          <div class="strip-left">
            <span class="strip-icon">${eff.icon}</span>
            <div class="strip-text-group">
              <div class="strip-badge-row">
                <span class="strip-tag">${eff.badgeText}</span>
              </div>
              <strong class="strip-title">${eff.name}</strong>
              <div class="strip-desc">${eff.shortDesc || (eff.trigger + ' ➔ ' + eff.penalty)}</div>
            </div>
          </div>
          <div class="strip-right">
            <span class="strip-timer">⏳ ${eff.turns} ${eff.turns === 1 ? 'ход' : 'х.'}</span>
            <span class="strip-arrow">›</span>
          </div>
        `;

        strip.addEventListener('click', () => {
          openEffectDetailsModal(eff, allEffects);
        });

        activeDecreesList.appendChild(strip);
      });
    }
  }

  // Expose to window for board clicks on frozen pieces / traps
  window.chessApp = {
    getAllActiveEffects,
    openEffectDetailsModal,
    closeEffectDetailsModal,
    get deckManager() { return deckManager; },
    get botDeckManager() { return botDeckManager; },
    get game() { return game; },
    get boardUI() { return boardUI; },
    get timerWhite() { return timerWhite; },
    get timerBlack() { return timerBlack; },
    get totalMovesCount() { return totalMovesCount; },
    get hasMovedThisTurn() { return hasMovedThisTurn; },
    get currentTurnPlayer() { return currentTurnPlayer; },
    applyCardEffect,
    initiateCardPlay,
    handleEndTurnClick,
    finishPlayerTurn,
    playCardBoardAnimation,
    recordCardHistory,
    showToast
  };

  function initiateCardPlay(card) {
    closeCardsInventory();
    if (game.game_over()) return;
    // Check if it's player's turn (in online/bot mode)
    const activeColor = (gameVariant === 'cards') ? currentTurnPlayer : ((mode === 'online' || mode === 'bot') ? myColor : (game ? game.turn() : 'w'));
    if ((mode === 'online' || mode === 'bot') && activeColor !== myColor) {
      showToast('Карты можно разыгрывать только в свой ход!');
      return;
    }

    // Hearthstone Mana Check
    const activeMana = activeColor === 'w' ? manaWhite : manaBlack;
    const cost = card.manaCost || 1;
    if (activeMana.current < cost) {
      if (window.sounds) window.sounds.play('illegal');
      showToast(`💎 Недостаточно маны! Нужно ${cost}, у вас ${activeMana.current}`);
      return;
    }

    // Special multi-step handling for Shadow Swap
    if (card.id === 'shadow_swap') {
      const bState = game.board();
      let hasKnight = false, hasPawn = false;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = bState[r][c];
          if (p && p.color === activeColor) {
            if (p.type === 'n') hasKnight = true;
            if (p.type === 'p') hasPawn = true;
          }
        }
      }
      if (!hasKnight || !hasPawn) {
        showToast('Для «Обмена теней» вам нужны и Конь, и Пешка на доске!');
        return;
      }

      pendingCard = card;
      targetingStep = 1;
      shadowSwapKnight = null;
      targetingBanner.classList.remove('hidden');
      document.getElementById('targeting-instructions').innerHTML = 'Шаг 1 из 2: <strong>Выберите вашего Коня 🐎</strong> (подсвечен золотым)';
      boardUI.setTargetingMode('my_knight');
      showToast('Шаг 1: Кликните по вашему Коню на доске');
      return;
    }

    // Special multi-step handling for Void Teleport
    if (card.id === 'void_teleport') {
      const bState = game.board();
      let hasMyPiece = false;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = bState[r][c];
          if (p && p.color === activeColor && p.type !== 'k') hasMyPiece = true;
        }
      }
      if (!hasMyPiece || (boardUI && !boardUI.hasValidTargets('teleport_dest'))) {
        showToast('На доске нет подходящих фигур или свободных клеток для телепортации!');
        return;
      }

      pendingCard = card;
      targetingStep = 1;
      voidTeleportPiece = null;
      targetingBanner.classList.remove('hidden');
      document.getElementById('targeting-instructions').innerHTML = 'Шаг 1 из 2: <strong>Выберите вашу фигуру</strong> (кроме короля)';
      boardUI.setTargetingMode('my_piece');
      showToast('Шаг 1: Кликните по фигуре, которую хотите переместить');
      return;
    }

    if (card.requiresTarget) {
      if (boardUI && !boardUI.hasValidTargets(card.requiresTarget)) {
        if (window.sounds) window.sounds.play('illegal');
        showToast(`⚠️ На доске нет подходящих целей для карты «${card.name}»!`);
        return;
      }
      pendingCard = card;
      targetingBanner.classList.remove('hidden');
      document.getElementById('targeting-instructions').innerHTML = card.targetHint || `Выберите цель на доске для «${card.name}»`;
      boardUI.setTargetingMode(card.requiresTarget);
      showToast(card.targetHint || `Выберите цель на доске для «${card.name}»`);
    } else {
      applyCardEffect(card, null, false);
    }
  }

  function cancelTargeting() {
    pendingCard = null;
    targetingStep = 1;
    shadowSwapKnight = null;
    voidTeleportPiece = null;
    targetingBanner.classList.add('hidden');
    if (boardUI) boardUI.setTargetingMode(null);
  }

  btnCancelTarget.addEventListener('click', cancelTargeting);

  function handleSquareTargeted(square) {
    if (!pendingCard) return;

    if (pendingCard.id === 'shadow_swap') {
      if (targetingStep === 1) {
        shadowSwapKnight = square;
        targetingStep = 2;
        boardUI.setTargetingMode('my_pawn', shadowSwapKnight);
        document.getElementById('targeting-instructions').innerHTML = `Шаг 2 из 2: <strong>Выберите вашу Пешку ♟️</strong> для обмена с конём (${square})`;
        showToast(`Конь (${square}) выбран! Теперь кликните по вашей пешке`);
        return;
      } else if (targetingStep === 2) {
        const swapPawn = square;
        const swapKnight = shadowSwapKnight;
        const card = pendingCard;
        cancelTargeting();
        applyShadowSwap(swapKnight, swapPawn, false, card);
        return;
      }
    }

    if (pendingCard.id === 'void_teleport') {
      if (targetingStep === 1) {
        voidTeleportPiece = square;
        targetingStep = 2;
        boardUI.setTargetingMode('teleport_dest', voidTeleportPiece);
        document.getElementById('targeting-instructions').innerHTML = `Шаг 2 из 2: <strong>Выберите свободную клетку</strong> на вашей половине доски`;
        showToast(`Фигура (${square.toUpperCase()}) выбрана! Теперь кликните по свободной клетке`);
        return;
      } else if (targetingStep === 2) {
        const toSquare = square;
        const fromSquare = voidTeleportPiece;
        const card = pendingCard;
        cancelTargeting();
        applyVoidTeleport(fromSquare, toSquare, false, card);
        return;
      }
    }

    const card = pendingCard;
    cancelTargeting();
    applyCardEffect(card, square, false);
  }

  function isColorKingInCheck(color) {
    if (!game) return false;
    if (game.turn() === color) return game.in_check();
    const parts = game.fen().split(' ');
    parts[1] = color;
    parts[3] = '-';
    const probe = new Chess();
    if (!probe.load(parts.join(' '))) return false;
    if (typeof probe.set_freeze_fn === 'function') {
      probe.set_freeze_fn((sq) => (gameVariant === 'cards' && deckManager) ? deckManager.isPieceFrozen(sq) : false);
    }
    return probe.in_check();
  }

  function applyVoidTeleport(fromSquare, toSquare, isRemote = false, card = null) {
    const piece = game.get(fromSquare);
    if (!piece || game.get(toSquare)) return;

    const casterColor = isRemote ? opponentColor : ((mode === 'pass') ? ((gameVariant === 'cards') ? currentTurnPlayer : (game ? game.turn() : 'w')) : myColor);
    const prevFen = game.fen();

    game.remove(fromSquare);
    game.put(piece, toSquare);
    game.load(game.fen());

    if (!isRemote && hasMovedThisTurn && isColorKingInCheck(casterColor)) {
      game.load(prevFen);
      if (window.sounds) window.sounds.play('illegal');
      showToast('⚠️ Нельзя подставлять своего Короля под шах после хода!');
      return;
    }

    if (deckManager && typeof deckManager.movePieceBuffs === 'function') {
      deckManager.movePieceBuffs(fromSquare, toSquare);
    }

    const activeCard = card || pendingCard || { name: 'Портал Бездны', icon: '🌀', manaCost: 4 };
    showCardPlayCinematic(activeCard, !isRemote, `${fromSquare.toUpperCase()} ➔ ${toSquare.toUpperCase()}`);

    const cost = activeCard.manaCost || 4;
    if (casterColor === 'w') {
      manaWhite.current = Math.max(0, manaWhite.current - cost);
    } else {
      manaBlack.current = Math.max(0, manaBlack.current - cost);
    }
    if (!isRemote && deckManager) deckManager.spendMana(cost);
    if (isRemote && botDeckManager) botDeckManager.spendMana(cost);
    updateManaDisplay();

    if (!isRemote) {
      if (activeCard && activeCard.instanceId) deckManager.removeCard(activeCard.instanceId);
      if (mode === 'online') {
        network.sendCardPlay(activeCard, toSquare, myColor, 'void_teleport', { fromSq: fromSquare, toSq: toSquare }, game.fen());
      }
    }

    if (window.sounds) window.sounds.play('thunder');
    showToast(`🌀 «Портал Бездны»: фигура перемещена с ${fromSquare.toUpperCase()} на ${toSquare.toUpperCase()}!`);
    boardUI.lastMove = { from: fromSquare, to: toSquare };
    recordCardHistory(activeCard, casterColor, toSquare);
    renderCardsHand();
    if (boardUI) boardUI.render();
    playCardBoardAnimation(activeCard, {
      isMe: !isRemote,
      targetSquare: toSquare,
      affectedSquares: [fromSquare, toSquare],
      paths: [{ from: fromSquare, to: toSquare }],
      fxTheme: 'teleport',
      label: `🌀 ${fromSquare.toUpperCase()} ➔ ${toSquare.toUpperCase()}`
    });
  }

  function applyShadowSwap(knightSq, pawnSq, isRemote = false, card = null) {
    const kPiece = game.get(knightSq);
    const pPiece = game.get(pawnSq);
    if (!kPiece || !pPiece) return;

    const casterColor = isRemote ? opponentColor : ((mode === 'pass') ? ((gameVariant === 'cards') ? currentTurnPlayer : (game ? game.turn() : 'w')) : myColor);
    const prevFen = game.fen();

    game.remove(knightSq);
    game.remove(pawnSq);
    game.put(kPiece, pawnSq);

    // If pawn lands on rank 1 or 8, promote it to a Knight so it never gets stuck
    const destRank = parseInt(knightSq[1], 10);
    const isPawnOnBackRank = (pPiece.type === 'p') && ((pPiece.color === 'w' && destRank === 1) || (pPiece.color === 'b' && destRank === 8));
    if (isPawnOnBackRank) {
      game.put({ type: 'n', color: pPiece.color }, knightSq);
    } else {
      game.put(pPiece, knightSq);
    }
    game.load(game.fen());

    if (!isRemote && hasMovedThisTurn && isColorKingInCheck(casterColor)) {
      game.load(prevFen);
      if (window.sounds) window.sounds.play('illegal');
      showToast('⚠️ Нельзя подставлять своего Короля под шах после хода!');
      return;
    }

    const activeCard = card || pendingCard || { name: 'Обмен теней', icon: '👥', manaCost: 3 };
    const cost = activeCard.manaCost || 3;
    if (casterColor === 'w') {
      manaWhite.current = Math.max(0, manaWhite.current - cost);
    } else {
      manaBlack.current = Math.max(0, manaBlack.current - cost);
    }
    if (!isRemote && deckManager) deckManager.spendMana(cost);
    if (isRemote && botDeckManager) botDeckManager.spendMana(cost);
    updateManaDisplay();
    recordCardHistory(activeCard, casterColor, pawnSq);

    if (window.sounds) window.sounds.play('castle');

    if (card) {
      showCardPlayCinematic(card, !isRemote, `Конь (${knightSq}) ⇄ Пешка (${pawnSq})`);
    }

    if (window.logger) {
      window.logger.card(isRemote ? opponentColor : myColor, card, `Конь ${knightSq} ⇄ Пешка ${pawnSq}`, isRemote);
    }

    if (!isRemote && card) {
      deckManager.removeCard(card.instanceId);
      if (mode === 'online') {
        network.sendCardPlay(card, null, myColor, 'shadow_swap', { knightSq, pawnSq }, game.fen());
      }
      showToast(isPawnOnBackRank 
        ? `👥 Обмен теней: Конь переместился на ${pawnSq}, а пешка стала всадником на ${knightSq}!` 
        : `👥 Обмен теней: Конь (${knightSq}) и Пешка (${pawnSq}) поменялись местами!`, 4000);
    } else {
      showToast(`👥 Соперник применил «Обмен теней»: Конь и Пешка поменялись местами!`, 4000);
    }

    boardUI.lastMove = { from: knightSq, to: pawnSq };
    if (deckManager && typeof deckManager.swapPieceBuffs === 'function') {
      deckManager.swapPieceBuffs(knightSq, pawnSq);
      if (isPawnOnBackRank && deckManager.deadlyPoisons && deckManager.deadlyPoisons[knightSq]) {
        delete deckManager.deadlyPoisons[knightSq];
      }
    }
    renderCardsHand();
    if (boardUI) boardUI.render();
    playCardBoardAnimation(activeCard, {
      isMe: !isRemote,
      targetSquare: pawnSq,
      affectedSquares: [knightSq, pawnSq],
      paths: [{ from: knightSq, to: pawnSq, bidirectional: true }],
      fxTheme: 'teleport',
      label: isPawnOnBackRank ? '👥 ОБМЕН + КОНЬ!' : `👥 ${knightSq.toUpperCase()} ⇄ ${pawnSq.toUpperCase()}`
    });
  }

  function applyCardEffect(card, targetSquare, isRemote = false) {
    showCardPlayCinematic(card, !isRemote, targetSquare);

    const casterColor = isRemote ? opponentColor : ((mode === 'pass') ? ((gameVariant === 'cards') ? currentTurnPlayer : (game ? game.turn() : 'w')) : myColor);
    const animOpts = {
      isMe: !isRemote,
      targetSquare: targetSquare,
      affectedSquares: targetSquare ? [targetSquare] : [],
      paths: [],
      boardWave: false,
      fxTheme: 'arcane',
      label: `${card.icon} ${card.name}`
    };

    const cost = card.manaCost || 1;
    if (casterColor === 'w') {
      manaWhite.current = Math.max(0, manaWhite.current - cost);
    } else {
      manaBlack.current = Math.max(0, manaBlack.current - cost);
    }
    if (!isRemote && deckManager) deckManager.spendMana(cost);
    if (isRemote && botDeckManager) botDeckManager.spendMana(cost);
    updateManaDisplay();
    recordCardHistory(card, casterColor, targetSquare);

    if (!isRemote) {
      deckManager.removeCard(card.instanceId);
      if (mode === 'online') {
        network.sendCardPlay(card, targetSquare, myColor, null, null, game.fen());
      }
    }

    if (window.logger) {
      window.logger.card(casterColor, card, targetSquare, isRemote);
    }

    // Check if opponent has Counterspell or Spell Reflect secret active!
    if (card.type !== 'decree') {
      const reflectIdx = deckManager.activeDecrees.findIndex(d => d.id === 'spell_reflect' && d.owner !== casterColor);
      if (reflectIdx !== -1) {
        const reflectDecree = deckManager.activeDecrees.splice(reflectIdx, 1)[0];
        if (window.sounds) window.sounds.play('curse_trigger');
        if (reflectDecree.owner === myColor) {
          triggerCardDraw(true);
          triggerCardDraw(true);
          showToast(`🔮 Ваш «Отражающий Щит» сработал! Заклинание «${card.name}» соперника отражено, вы взяли +2 карты!`, 5000);
        } else {
          if (botDeckManager) {
            botDeckManager.drawCard();
            botDeckManager.drawCard();
          }
          showToast(`🔮 «Отражающий Щит» соперника сработал! Ваше заклинание «${card.name}» отражено, соперник взял 2 карты!`, 5000);
        }
        renderCardsHand();
        renderActiveDecrees();
        if (boardUI) boardUI.render();
        playCardBoardAnimation(card, {
          isMe: !isRemote,
          targetSquare,
          affectedSquares: targetSquare ? [targetSquare] : [],
          boardWave: true,
          fxTheme: 'curse',
          burstIcon: '🪞',
          label: '🪞 ОТРАЖЕНО!'
        });
        return;
      }

      const csIdx = deckManager.activeDecrees.findIndex(d => d.id === 'counterspell' && d.owner !== casterColor);
      if (csIdx !== -1) {
        deckManager.activeDecrees.splice(csIdx, 1);
        if (window.sounds) window.sounds.play('curse_trigger');
        if (casterColor === myColor) {
          showToast(`🔮 «Антимагическая Сфера» соперника сработала! Ваше заклинание «${card.name}» нейтрализовано!`, 5000);
        } else {
          showToast(`🔮 Ваша «Антимагическая Сфера» сработала! Заклинание соперника «${card.name}» нейтрализовано!`, 5000);
        }
        renderCardsHand();
        renderActiveDecrees();
        if (boardUI) boardUI.render();
        playCardBoardAnimation(card, {
          isMe: !isRemote,
          targetSquare,
          affectedSquares: targetSquare ? [targetSquare] : [],
          boardWave: true,
          fxTheme: 'curse',
          burstIcon: '🔮',
          label: '🔮 ОТМЕНА!'
        });
        return;
      }
    }

    // Apply Effect
    if (card.type === 'decree') {
      deckManager.addDecree(card, casterColor, totalMovesCount);
      const enemyCol = casterColor === 'w' ? 'b' : 'w';
      animOpts.fxTheme = 'curse';
      animOpts.boardWave = true;

      if (card.id === 'forbidden_square' && targetSquare) {
        const addedDecree = deckManager.activeDecrees[deckManager.activeDecrees.length - 1];
        if (addedDecree) addedDecree.targetSquare = targetSquare;
        deckManager.setForbiddenSquare(targetSquare, casterColor, card.duration || 3, totalMovesCount);
        animOpts.affectedSquares = [targetSquare];
        animOpts.boardWave = false;
        animOpts.label = `☠️ МЕТКА (${targetSquare.toUpperCase()})`;
        if (casterColor === myColor) {
          showToast(`☠️ Вы установили «Чёрную Метку» на клетку ${targetSquare.toUpperCase()}! Любой враг застынет во льду.`);
        } else {
          showToast(`⚠️ Соперник заминировал клетку ${targetSquare.toUpperCase()}! Не наступайте на неё, иначе фигура замёрзнет!`, 5000);
        }
      } else {
        if (card.id === 'gravity_well') {
          animOpts.affectedSquares = ['d4', 'd5', 'e4', 'e5'];
          animOpts.label = '🕳️ ЦЕНТР ПОД ВОРОНКОЙ';
        } else if (card.id === 'curse_bishop') {
          animOpts.affectedSquares = findPieceSquares(enemyCol, ['b']);
          animOpts.label = '⛪ СЛОНЫ ОСЛЕПЛЕНЫ';
        } else if (card.id === 'queen_burden') {
          animOpts.affectedSquares = findPieceSquares(enemyCol, ['q']);
          animOpts.label = '👑 ФЕРЗЬ ПЕРЕГРУЖЕН';
        } else if (card.id === 'curse_knight') {
          animOpts.affectedSquares = findPieceSquares(enemyCol, ['n']);
          animOpts.label = '🐎 ОКОВЫ КЕНТАВРА';
        } else if (card.id === 'curse_rook') {
          animOpts.affectedSquares = findPieceSquares(enemyCol, ['r']);
          animOpts.label = '🏰 ОСАДНЫЙ НАЛОГ';
        } else if (card.id === 'tax_castle') {
          animOpts.affectedSquares = findPieceSquares(enemyCol, ['k']);
          animOpts.label = '🛡️ ЗАПРЕТ РОКИРОВКИ';
        } else if (card.id === 'doomsday') {
          animOpts.affectedSquares = findPieceSquares(enemyCol, ['p']).slice(0, 4);
          animOpts.label = '⏳ СУДНЫЙ ДЕНЬ (3х)';
        } else {
          animOpts.label = `${card.icon} ${card.name}`;
        }

        if (casterColor === myColor) {
          showToast(`📜 Вы издали указ: «${card.name}»! Соперник будет наказан при нарушении.`);
        } else {
          showToast(`⚠️ Соперник наложил проклятие: «${card.name}»! Проверьте правила (кнопка "Эффекты")!`, 5000);
        }
      }
      if (window.sounds) window.sounds.play('curse');
    } else {
      // Instant Spells
      switch (card.id) {
        case 'freeze_piece':
          animOpts.fxTheme = 'ice';
          animOpts.label = '❄️ ЗАМОРОЗКА (1х)';
          if (targetSquare) {
            const piece = boardUI.getPieceAt(targetSquare);
            const targetColor = piece ? piece.color : (casterColor === 'w' ? 'b' : 'w');
            const wasInCheck = game.in_check();
            deckManager.freezePiece(targetSquare, targetColor, 1, totalMovesCount, 'freeze_piece');
            if (window.sounds) window.sounds.play('freeze');
            if (casterColor === myColor) {
              if (wasInCheck && !game.in_check()) {
                animOpts.label = '❄️ ШАХ СНЯТ!';
                showToast(`❄️ Шах снят! Фигура соперника на ${targetSquare.toUpperCase()} закована во лёд!`, 5000);
              } else {
                showToast(`❄️ Вы заморозили фигуру соперника на ${targetSquare.toUpperCase()} на 1 ход!`);
              }
            } else {
              showToast(`❄️ Соперник заморозил вашу фигуру на ${targetSquare.toUpperCase()}! Она не может ходить 1 ход!`, 5000);
            }
          }
          break;

        case 'smoke_screen':
          animOpts.fxTheme = 'smoke';
          if (targetSquare) {
            let fileChar = targetSquare[0];
            let rankNum = parseInt(targetSquare[1], 10);
            if (fileChar === 'h') fileChar = 'g';
            if (rankNum === 8) rankNum = 7;
            const nextFile = String.fromCharCode(fileChar.charCodeAt(0) + 1);
            const nextRank = rankNum + 1;
            const smokeSquares = [fileChar + rankNum, nextFile + rankNum, fileChar + nextRank, nextFile + nextRank];
            deckManager.setSmokeArea(smokeSquares, 2, totalMovesCount, casterColor);
            animOpts.affectedSquares = smokeSquares;
            animOpts.label = '🌫️ ТУМАН 2×2';
            if (window.sounds) window.sounds.play('card_play');
            showToast(`🌫️ Туман окутал клетки ${fileChar + rankNum}–${nextFile + nextRank}! Взятия запрещены!`);
          }
          break;

        case 'reinforcements':
          animOpts.fxTheme = 'holy';
          animOpts.label = '🎺 +ПЕШКА';
          if (targetSquare) {
            game.put({ type: 'p', color: casterColor }, targetSquare);
            game.load(game.fen());
            if (window.sounds) window.sounds.play('card_play');
            showToast(`🎺 «Зов Резерва»: Пешка призвана на ${targetSquare}!`);
          }
          break;

        case 'infantry_march':
          animOpts.fxTheme = 'holy';
          if (targetSquare) {
            const piece = game.get(targetSquare);
            if (piece && piece.type === 'p') {
              const file = targetSquare[0];
              const rank = parseInt(targetSquare[1], 10);
              const forwardRank = piece.color === 'w' ? rank + 1 : rank - 1;
              const forwardSquare = file + forwardRank;
              if (forwardRank >= 1 && forwardRank <= 8 && !game.get(forwardSquare)) {
                game.remove(targetSquare);
                const isPromo = (piece.color === 'w' && forwardRank === 8) || (piece.color === 'b' && forwardRank === 1);
                game.put({ type: isPromo ? 'q' : 'p', color: piece.color }, forwardSquare);
                game.load(game.fen());
                boardUI.lastMove = { from: targetSquare, to: forwardSquare };
                animOpts.affectedSquares = [targetSquare, forwardSquare];
                animOpts.paths = [{ from: targetSquare, to: forwardSquare }];
                animOpts.targetSquare = forwardSquare;
                animOpts.label = isPromo ? '⚔️ ПРОРЫВ ➔ ♕!' : `⚔️ ${targetSquare.toUpperCase()} ➔ ${forwardSquare.toUpperCase()}`;
                if (window.sounds) window.sounds.play('move');
                showToast(isPromo 
                  ? `⚔️ Марш Пехоты: Пешка прорвалась на ${forwardSquare} и стала Ферзём!` 
                  : `⚔️ Марш Пехоты: Пешка совершила марш-бросок на ${forwardSquare}!`);
              }
            }
          }
          break;

        case 'kings_shield': {
          deckManager.setKingsShield(casterColor, 2, totalMovesCount);
          const kingSquares = findPieceSquares(casterColor, ['k']);
          animOpts.fxTheme = 'shield';
          animOpts.affectedSquares = kingSquares;
          animOpts.targetSquare = kingSquares[0] || null;
          animOpts.boardWave = true;
          animOpts.label = '✨ ЩИТ КОРОЛЯ (2х)';
          if (window.sounds) window.sounds.play('divine_shield');
          showToast('✨ «Аура Стойкости»: Король защищен золотым щитом на 2 хода!');
          break;
        }

        case 'alchemist_gold':
          animOpts.fxTheme = 'holy';
          animOpts.boardWave = true;
          animOpts.label = '🔮 +2 КАРТЫ';
          if (window.sounds) window.sounds.play('card_play');
          if (!isRemote) {
            const c1 = triggerCardDraw(true);
            const c2 = triggerCardDraw(true);
            if (c1 || c2) showToast('🔮 «Трансмутация»: получены новые карты!');
          } else if (botDeckManager) {
            botDeckManager.drawCard();
            botDeckManager.drawCard();
          }
          break;

        case 'time_warp':
          animOpts.fxTheme = 'teleport';
          animOpts.boardWave = true;
          animOpts.label = '⏳ +45с / -15с';
          if (window.sounds) window.sounds.play('card_play');
          if (casterColor === 'w') {
            timerWhite += 45;
            timerBlack = Math.max(5, timerBlack - 15);
          } else {
            timerBlack += 45;
            timerWhite = Math.max(5, timerWhite - 15);
          }
          updateTimerDisplay();
          showToast('⏳ Время искажено: +45 сек вам, -15 сек сопернику!');
          break;

        case 'divine_storm': {
          const enemyCol = casterColor === 'w' ? 'b' : 'w';
          const bState = game.board();
          const hitSquares = [];
          for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
              const p = bState[r][c];
              if (p && p.color === enemyCol && (p.type === 'n' || p.type === 'b')) {
                const sq = String.fromCharCode(97 + c) + (8 - r);
                deckManager.freezePiece(sq, enemyCol, 1, totalMovesCount, 'divine_storm');
                hitSquares.push(sq);
              }
            }
          }
          animOpts.fxTheme = 'lightning';
          animOpts.affectedSquares = hitSquares;
          animOpts.boardWave = true;
          animOpts.label = `⚡ ГРОМ ×${hitSquares.length}`;
          if (window.sounds) window.sounds.play('thunder');
          showToast('⚡ Небесный Гром заморозил всех вражеских коней и слонов!');
          break;
        }

        case 'divine_shield':
          animOpts.fxTheme = 'shield';
          animOpts.label = '🛡️ ЩИТ (2х)';
          if (targetSquare) {
            deckManager.addDivineShield(targetSquare, casterColor, 2, totalMovesCount);
            if (window.sounds) window.sounds.play('divine_shield');
            showToast(`🛡️ «Божественный Щит»: фигура на ${targetSquare.toUpperCase()} защищена от любых взятий на 2 хода!`);
          }
          break;

        case 'mirror_image': {
          const rank = casterColor === 'w' ? 2 : 7;
          let spawned = 0;
          const spawnedSquares = [];
          const files = ['d', 'e', 'c', 'f', 'b', 'g', 'a', 'h'];
          for (const f of files) {
            const sq = f + rank;
            if (!game.get(sq)) {
              game.put({ type: 'p', color: casterColor }, sq);
              spawnedSquares.push(sq);
              spawned++;
              if (spawned >= 2) break;
            }
          }
          game.load(game.fen());
          animOpts.fxTheme = 'holy';
          animOpts.affectedSquares = spawnedSquares;
          animOpts.targetSquare = spawnedSquares[0] || null;
          animOpts.label = `🪞 ×${spawned} ПЕШКИ`;
          if (window.sounds) window.sounds.play('card_play');
          showToast(`🪞 «Зеркальные Копии»: призвано ${spawned} призрачных пешек на ${rank}-й ряд!`);
          break;
        }

        case 'polymorph':
          animOpts.fxTheme = 'poison';
          animOpts.label = '🐸 → ПЕШКА (2х)';
          if (targetSquare) {
            const p = game.get(targetSquare);
            if (p && p.color !== casterColor && p.type !== 'k' && p.type !== 'p') {
              deckManager.addPolymorph(targetSquare, p.type, p.color, 2, totalMovesCount);
              game.remove(targetSquare);
              game.put({ type: 'p', color: p.color }, targetSquare);
              game.load(game.fen());
              if (window.sounds) window.sounds.play('curse_trigger');
              showToast(`🐸 «Превращение»: офицер соперника на ${targetSquare.toUpperCase()} обращён в пешку на 2 хода!`, 5000);
            }
          }
          break;

        case 'deadly_poison':
          animOpts.fxTheme = 'poison';
          animOpts.label = '🧪 ЯД (2х)';
          if (targetSquare) {
            deckManager.addDeadlyPoison(targetSquare, casterColor, 2, totalMovesCount);
            if (window.sounds) window.sounds.play('curse');
            showToast(`🧪 «Смертельный Яд»: пешка на ${targetSquare.toUpperCase()} отравлена! Любой нападавший погибнет.`);
          }
          break;

        case 'whirlwind': {
          const b = game.board();
          const knights = [];
          for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
              const p = b[r][c];
              if (p && p.type === 'n') {
                knights.push({ square: String.fromCharCode(97 + c) + (8 - r), col: c, row: r, piece: p });
              }
            }
          }
          knights.sort((a, b) => b.col - a.col);
          let shifted = 0;
          const windPaths = [];
          const windSquares = [];
          knights.forEach(k => {
            if (k.col < 7) {
              const targetSq = String.fromCharCode(97 + k.col + 1) + (8 - k.row);
              if (!game.get(targetSq)) {
                game.remove(k.square);
                game.put(k.piece, targetSq);
                if (deckManager && typeof deckManager.movePieceBuffs === 'function') {
                  deckManager.movePieceBuffs(k.square, targetSq);
                }
                windPaths.push({ from: k.square, to: targetSq });
                windSquares.push(targetSq);
                shifted++;
              }
            }
          });
          animOpts.fxTheme = 'teleport';
          animOpts.paths = windPaths;
          animOpts.affectedSquares = windSquares;
          animOpts.boardWave = true;
          animOpts.label = `🌪️ СДВИГ ×${shifted}`;
          if (shifted > 0) {
            game.load(game.fen());
            if (window.sounds) window.sounds.play('thunder');
            showToast(`🌪️ «Вихрь Ветров»: сдвинул ${shifted} коней на 1 клетку вправо!`);
          } else {
            if (window.sounds) window.sounds.play('card_play');
            showToast('🌪️ «Вихрь Ветров» пронёсся над доской.');
          }
          break;
        }

        case 'iron_guard':
          animOpts.fxTheme = 'shield';
          animOpts.label = '⚙️ БРОНЯ (2х)';
          if (targetSquare) {
            deckManager.addIronGuard(targetSquare, casterColor, 2, totalMovesCount);
            if (window.sounds) window.sounds.play('divine_shield');
            showToast(`🛡️ «Железный Панцирь»: фигура на ${targetSquare.toUpperCase()} неуязвима ко льду на 2 хода!`);
          }
          break;

        case 'arcane_intellect':
          animOpts.fxTheme = 'holy';
          animOpts.boardWave = true;
          animOpts.label = '📖 +2 КАРТЫ';
          if (window.sounds) window.sounds.play('card_play');
          if (!isRemote) {
            const c1 = triggerCardDraw(true);
            const c2 = triggerCardDraw(true);
            if (c1 || c2) showToast('📖 «Чародейский Интеллект»: получены новые карты в руку!');
          } else if (botDeckManager) {
            botDeckManager.drawCard();
            botDeckManager.drawCard();
          }
          break;

        case 'mind_vision': {
          animOpts.fxTheme = 'arcane';
          animOpts.boardWave = true;
          animOpts.label = '👁️ КОПИЯ КАРТЫ';
          if (window.sounds) window.sounds.play('card_play');
          let copied = null;
          if (!isRemote) {
            if (botDeckManager && botDeckManager.hand.length > 0) {
              copied = botDeckManager.hand[Math.floor(Math.random() * botDeckManager.hand.length)];
            }
          } else {
            if (deckManager.hand.length > 0) {
              copied = deckManager.hand[Math.floor(Math.random() * deckManager.hand.length)];
            }
          }
          if (!copied) {
            copied = deckManager.deck[Math.floor(Math.random() * deckManager.deck.length)];
          }
          if (!isRemote) {
            if (deckManager.hand.length < deckManager.maxHandSize) {
              deckManager.hand.push({ ...copied, instanceId: 'c_' + Math.random().toString(36).substr(2, 9) });
              renderCardsHand();
              showToast(`👁️ «Взгляд в Разум»: скопирована карта «${copied.name}»!`);
            } else {
              showToast('🃏 Рука заполнена (макс. 4 карты).');
            }
          } else {
            if (botDeckManager && botDeckManager.hand.length < botDeckManager.maxHandSize) {
              botDeckManager.hand.push({ ...copied, instanceId: 'c_' + Math.random().toString(36).substr(2, 9) });
            }
            showToast(`👁️ Соперник применил «Взгляд в Разум» и скопировал вашу карту!`);
          }
          break;
        }

        case 'confusion_step':
          animOpts.fxTheme = 'ice';
          animOpts.label = '💫 ОГЛУШЕНИЕ (1х)';
          if (targetSquare) {
            const oppCol = casterColor === 'w' ? 'b' : 'w';
            deckManager.freezePiece(targetSquare, oppCol, 1, totalMovesCount, 'confusion_step');
            if (window.sounds) window.sounds.play('freeze');
            showToast(`💫 «Астральное Оглушение»: фигура на ${targetSquare.toUpperCase()} застыла во льду на 1 ход!`);
          }
          break;

        case 'meteor_strike':
          animOpts.fxTheme = 'fire';
          animOpts.label = '☄️ УНИЧТОЖЕНА!';
          if (targetSquare) {
            const p = game.get(targetSquare);
            if (p && p.color !== casterColor && ['p', 'b', 'n'].includes(p.type)) {
              game.remove(targetSquare);
              game.load(game.fen());
              if (window.sounds) window.sounds.play('explosion');
              showToast(`☄️ «Метеоритный Удар»: фигура на ${targetSquare.toUpperCase()} стёрта с доски!`, 5000);
            }
          }
          break;

        case 'blessing_kings':
          animOpts.fxTheme = 'crown';
          animOpts.label = '🌟 ПЕШКА ➔ КОНЬ!';
          if (targetSquare) {
            const p = game.get(targetSquare);
            if (p && p.type === 'p') {
              game.remove(targetSquare);
              game.put({ type: 'n', color: casterColor }, targetSquare);
              game.load(game.fen());
              if (window.sounds) window.sounds.play('castle');
              showToast(`🌟 «Благословение Королей»: Пешка на ${targetSquare.toUpperCase()} стала верным Конём!`);
            }
          }
          break;

        case 'holy_well': {
          const frozenOwn = Object.keys(deckManager.frozenPieces || {}).filter(sq => deckManager.frozenPieces[sq]?.color === casterColor);
          deckManager.cleanseFrozen(casterColor);
          animOpts.fxTheme = 'holy';
          animOpts.affectedSquares = frozenOwn;
          animOpts.boardWave = true;
          animOpts.label = '💧 ЛЁД СНЯТ!';
          if (window.sounds) window.sounds.play('divine_shield');
          showToast('💧 «Священный Источник»: весь лёд сокрушён! Ваши фигуры очищены!');
          break;
        }

        case 'resurrection':
          animOpts.fxTheme = 'holy';
          animOpts.label = '🕊️ ПРИЗЫВ КОНЯ!';
          if (targetSquare && !game.get(targetSquare)) {
            game.put({ type: 'n', color: casterColor }, targetSquare);
            game.load(game.fen());
            if (window.sounds) window.sounds.play('card_play');
            showToast(`🕊️ «Великое Возрождение»: Конь призван на клетку ${targetSquare.toUpperCase()}!`);
          }
          break;

        case 'frostmourne':
          animOpts.fxTheme = 'ice';
          animOpts.label = '🗡️ ЧАРЫ ЛЬДА (2х)';
          if (targetSquare) {
            const p = boardUI ? boardUI.getPieceAt(targetSquare) : game.get(targetSquare);
            if (p && p.color === casterColor && p.type !== 'k') {
              const casterAlreadyMoved = isRemote ? (game.turn() !== casterColor) : hasMovedThisTurn;
              deckManager.addFrostmourne(targetSquare, casterColor, 2, totalMovesCount, casterAlreadyMoved);
              if (window.sounds) window.sounds.play('divine_shield');
              showToast(casterColor === myColor
                ? `🗡️ «Ледяная Скорбь»: ваша фигура на ${targetSquare.toUpperCase()} зачарована на 2 хода! Взятия заморозят врагов рядом.`
                : `🗡️ «Ледяная Скорбь»: соперник зачаровал фигуру на ${targetSquare.toUpperCase()}!`);
            }
          }
          break;

        case 'shadow_bolt':
          animOpts.fxTheme = 'curse';
          if (targetSquare) {
            const p = game.get(targetSquare);
            if (p && p.color !== casterColor && p.type !== 'k') {
              const rankNum = parseInt(targetSquare[1], 10);
              const backRank = p.color === 'w' ? rankNum - 1 : rankNum + 1;
              if (backRank >= 1 && backRank <= 8) {
                const backSq = targetSquare[0] + backRank;
                if (!game.get(backSq)) {
                  game.remove(targetSquare);
                  game.put(p, backSq);
                  game.load(game.fen());
                  if (deckManager && typeof deckManager.movePieceBuffs === 'function') {
                    deckManager.movePieceBuffs(targetSquare, backSq);
                  }
                  if (boardUI) boardUI.lastMove = { from: targetSquare, to: backSq };
                  animOpts.affectedSquares = [targetSquare, backSq];
                  animOpts.paths = [{ from: targetSquare, to: backSq }];
                  animOpts.targetSquare = backSq;
                  animOpts.label = `🌑 ${targetSquare.toUpperCase()} ➔ ${backSq.toUpperCase()}`;
                  if (window.sounds) window.sounds.play('explosion');
                  showToast(`🌑 «Теневой Разряд»: фигура на ${targetSquare.toUpperCase()} отброшена назад на ${backSq.toUpperCase()}!`);
                }
              }
            }
          }
          break;

        case 'healing_prayer': {
          const enemyCol = casterColor === 'w' ? 'b' : 'w';
          const cleansedSquares = Object.keys(deckManager.frozenPieces || {}).filter(sq => deckManager.frozenPieces[sq]?.color === casterColor);
          deckManager.activeDecrees = deckManager.activeDecrees.filter(d => d.owner === casterColor);
          let thawed = 0;
          for (const sq in deckManager.frozenPieces) {
            const fp = deckManager.frozenPieces[sq];
            const p = game.get(sq);
            if ((p && p.color === casterColor) || fp.color === casterColor) {
              delete deckManager.frozenPieces[sq];
              thawed++;
            }
          }
          let clearedTraps = 0;
          if (deckManager.forbiddenSquares) {
            for (const sq in deckManager.forbiddenSquares) {
              const trap = deckManager.forbiddenSquares[sq];
              if (trap.byPlayer === enemyCol || trap.owner === enemyCol) {
                delete deckManager.forbiddenSquares[sq];
                clearedTraps++;
              }
            }
          }
          animOpts.fxTheme = 'holy';
          animOpts.affectedSquares = cleansedSquares;
          animOpts.boardWave = true;
          animOpts.label = '🕊️ ОЧИЩЕНИЕ!';
          if (window.sounds) window.sounds.play('divine_shield');
          showToast(`🕊️ «Слово Очищения»: вражеские указы, ловушки (${clearedTraps}) и заморозки (${thawed}) развеяны!`);
          break;
        }

        case 'arrow_volley':
          animOpts.fxTheme = 'ice';
          if (targetSquare) {
            const rankNum = parseInt(targetSquare[1], 10);
            const enemyCol = casterColor === 'w' ? 'b' : 'w';
            let frozenPawns = 0;
            const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
            const frozenSquares = [];
            for (const f of files) {
              const sq = f + rankNum;
              const p = game.get(sq);
              if (p && p.color === enemyCol && p.type === 'p') {
                deckManager.freezePiece(sq, enemyCol, 1, totalMovesCount, 'arrow_volley');
                frozenSquares.push(sq);
                frozenPawns++;
              }
            }
            animOpts.affectedSquares = frozenSquares.length ? frozenSquares : files.map(f => f + rankNum);
            animOpts.paths = [{ from: 'a' + rankNum, to: 'h' + rankNum }];
            animOpts.label = frozenPawns > 0 ? `🏹 ЗАМОРОЖЕНО ×${frozenPawns}` : `🏹 РЯД ${rankNum}`;
            if (window.sounds) window.sounds.play('freeze');
            showToast(frozenPawns > 0
              ? `🏹 «Шквал Стрел»: заморожено ${frozenPawns} пеш. врага на ${rankNum}-й горизонтали!`
              : `🏹 «Шквал Стрел» обрушился на ${rankNum}-ю горизонталь!`);
          }
          break;

        case 'kings_gambit':
          animOpts.fxTheme = 'crown';
          if (targetSquare) {
            const rook = game.get(targetSquare);
            if (rook && rook.color === casterColor && rook.type === 'r') {
              let kingSq = null;
              const b = game.board();
              for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                  const piece = b[r][c];
                  if (piece && piece.color === casterColor && piece.type === 'k') {
                    kingSq = String.fromCharCode(97 + c) + (8 - r);
                    break;
                  }
                }
                if (kingSq) break;
              }
              if (kingSq) {
                const kingPiece = game.get(kingSq);
                game.remove(targetSquare);
                game.remove(kingSq);
                game.put(kingPiece, targetSquare);
                game.put(rook, kingSq);
                game.load(game.fen());
                if (window.sounds) window.sounds.play('castle');
                boardUI.lastMove = { from: kingSq, to: targetSquare };
                animOpts.affectedSquares = [kingSq, targetSquare];
                animOpts.paths = [{ from: kingSq, to: targetSquare, bidirectional: true }];
                animOpts.label = `🏰 ${kingSq.toUpperCase()} ⇄ ${targetSquare.toUpperCase()}`;
                showToast(`🏰 «Королевский Гамбит»: Король и Ладья мгновенно поменялись местами!`);
              }
            }
          }
          break;

        case 'chain_lightning':
          animOpts.fxTheme = 'lightning';
          if (targetSquare) {
            const enemyCol = casterColor === 'w' ? 'b' : 'w';
            const targetFile = targetSquare.charCodeAt(0) - 97;
            const targetRank = parseInt(targetSquare[1], 10);
            let count = 0;
            const hitSquares = [];
            const chainPaths = [];
            for (let df = -1; df <= 1; df++) {
              for (let dr = -1; dr <= 1; dr++) {
                const f = targetFile + df;
                const r = targetRank + dr;
                if (f >= 0 && f < 8 && r >= 1 && r <= 8) {
                  const sq = String.fromCharCode(97 + f) + r;
                  const p = game.get(sq);
                  if (p && p.color === enemyCol && p.type !== 'k') {
                    deckManager.freezePiece(sq, enemyCol, 1, totalMovesCount, 'chain_lightning');
                    hitSquares.push(sq);
                    if (sq !== targetSquare) chainPaths.push({ from: targetSquare, to: sq });
                    count++;
                  }
                }
              }
            }
            animOpts.affectedSquares = hitSquares.length ? hitSquares : [targetSquare];
            animOpts.paths = chainPaths;
            animOpts.label = `⚡ ЦЕПЬ ×${count}`;
            if (window.sounds) window.sounds.play('thunder');
            showToast(`⚡ «Цепная Молния» поразила ${count} фигур(ы) противника ледяным разрядом!`);
          }
          break;

        case 'shield_wall': {
          let shielded = 0;
          const shieldedSquares = [];
          const b = game.board();
          for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
              const p = b[r][c];
              if (p && p.color === casterColor && p.type === 'p') {
                const sq = String.fromCharCode(97 + c) + (8 - r);
                deckManager.addIronGuard(sq, casterColor, 2, totalMovesCount);
                shieldedSquares.push(sq);
                shielded++;
              }
            }
          }
          animOpts.fxTheme = 'shield';
          animOpts.affectedSquares = shieldedSquares;
          animOpts.boardWave = true;
          animOpts.label = `🛡️ СТЕНА (${shielded} пеш.)`;
          if (window.sounds) window.sounds.play('divine_shield');
          showToast(`🛡️ «Стена Щитов»: все союзные пешки (${shielded}) получили иммунитет ко льду на 2 хода!`);
          break;
        }

        case 'blood_pact': {
          if (casterColor === 'w') {
            timerWhite = Math.max(1, timerWhite - 20);
          } else {
            timerBlack = Math.max(1, timerBlack - 20);
          }
          updateTimerDisplay();
          if (!isRemote) {
            triggerCardDraw(true);
            triggerCardDraw(true);
          } else if (botDeckManager) {
            botDeckManager.drawCard();
            botDeckManager.drawCard();
          }
          animOpts.fxTheme = 'curse';
          animOpts.boardWave = true;
          animOpts.label = '🩸 -20с ➔ +2 КАРТЫ';
          if (window.sounds) window.sounds.play('card_play');
          showToast(`🩸 «Кровавый Пакт»: принесено в жертву 20 сек времени! Получено +2 карты из колоды!`);
          break;
        }

        case 'earthquake': {
          let shiftedPawns = 0;
          const b = game.board();
          const toShift = [];
          const quakePaths = [];
          const quakeSquares = [];
          for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
              const p = b[r][c];
              if (p && p.type === 'p') {
                const currentSq = String.fromCharCode(97 + c) + (8 - r);
                const forwardRank = p.color === 'w' ? (8 - r) + 1 : (8 - r) - 1;
                if (forwardRank >= 1 && forwardRank <= 8) {
                  const forwardSq = String.fromCharCode(97 + c) + forwardRank;
                  if (game.get(forwardSq) && c > 0) {
                    const leftSq = String.fromCharCode(97 + c - 1) + (8 - r);
                    toShift.push({ currentSq, leftSq, piece: p });
                  }
                }
              }
            }
          }
          toShift.forEach(item => {
            if (!game.get(item.leftSq)) {
              game.remove(item.currentSq);
              game.put(item.piece, item.leftSq);
              if (deckManager && typeof deckManager.movePieceBuffs === 'function') {
                deckManager.movePieceBuffs(item.currentSq, item.leftSq);
              }
              quakePaths.push({ from: item.currentSq, to: item.leftSq });
              quakeSquares.push(item.leftSq);
              shiftedPawns++;
            }
          });
          animOpts.fxTheme = 'fire';
          animOpts.paths = quakePaths;
          animOpts.affectedSquares = quakeSquares;
          animOpts.boardWave = true;
          animOpts.label = `🌋 СДВИГ ×${shiftedPawns}`;
          if (shiftedPawns > 0) {
            game.load(game.fen());
            if (window.sounds) window.sounds.play('thunder');
            showToast(`🌋 «Землетрясение»: ${shiftedPawns} заблокированных пешек сдвинулись влево!`);
          } else {
            if (window.sounds) window.sounds.play('card_play');
            showToast('🌋 «Землетрясение» потрясло доску!');
          }
          break;
        }

        case 'spell_theft': {
          animOpts.fxTheme = 'curse';
          animOpts.boardWave = true;
          animOpts.label = '📖 КРАЖА КАРТЫ';
          if (window.sounds) window.sounds.play('card_play');
          let stolen = null;
          if (!isRemote) {
            if (botDeckManager && botDeckManager.hand.length > 0) {
              const idx = Math.floor(Math.random() * botDeckManager.hand.length);
              stolen = botDeckManager.hand.splice(idx, 1)[0];
            }
            if (!stolen) {
              stolen = deckManager.deck[Math.floor(Math.random() * deckManager.deck.length)];
            }
            if (deckManager.hand.length < deckManager.maxHandSize) {
              deckManager.hand.push({ ...stolen, instanceId: 'c_' + Math.random().toString(36).substr(2, 9) });
              renderCardsHand();
              showToast(`📖 «Похищение Магии»: вы украли карту «${stolen.name}» из руки противника!`);
            } else {
              showToast('🃏 Рука заполнена (макс. 4 карты).');
            }
          } else {
            if (deckManager.hand.length > 0) {
              const idx = Math.floor(Math.random() * deckManager.hand.length);
              stolen = deckManager.hand.splice(idx, 1)[0];
              renderCardsHand();
            }
            if (botDeckManager && stolen && botDeckManager.hand.length < botDeckManager.maxHandSize) {
              botDeckManager.hand.push({ ...stolen, instanceId: 'c_' + Math.random().toString(36).substr(2, 9) });
            }
            showToast(`⚠️ «Похищение Магии»: противник украл карту «${stolen ? stolen.name : 'заклинание'}» из вашей руки!`);
          }
          break;
        }

        case 'blizzard': {
          const oppCol = casterColor === 'w' ? 'b' : 'w';
          const b = game.board();
          let frozenCount = 0;
          const frozenSquares = [];
          for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
              const p = b[r][c];
              if (p && p.color === oppCol && p.type !== 'k') {
                const sq = String.fromCharCode(97 + c) + (8 - r);
                deckManager.freezePiece(sq, oppCol, 1, totalMovesCount, 'blizzard');
                frozenSquares.push(sq);
                frozenCount++;
              }
            }
          }
          animOpts.fxTheme = 'ice';
          animOpts.affectedSquares = frozenSquares;
          animOpts.boardWave = true;
          animOpts.label = `🌨️ СНЕЖНАЯ БУРЯ ×${frozenCount}`;
          if (window.sounds) {
            window.sounds.play('freeze');
            setTimeout(() => window.sounds.play('thunder'), 180);
          }
          showToast(casterColor === myColor
            ? `❄️ «Снежная Буря»: ${frozenCount} фигур противника закованы в лёд на 1 ход!`
            : `❄️ «Снежная Буря»: вся ваша армия закована в лёд на 1 ход!`, 6000);
          break;
        }

        case 'fire_trail':
          animOpts.fxTheme = 'fire';
          animOpts.label = '🔥 ОГНЕННЫЙ СЛЕД (2х)';
          if (targetSquare) {
            deckManager.addFireTrail(targetSquare, casterColor, 2, totalMovesCount);
            if (window.sounds) window.sounds.play('explosion');
            showToast(`🔥 «Огненный След»: клетка ${targetSquare.toUpperCase()} охвачена пламенем на 2 хода!`);
          }
          break;

        case 'coronation':
          animOpts.fxTheme = 'crown';
          animOpts.label = '👑 КОРОНАЦИЯ ➔ ♕!';
          if (targetSquare) {
            const p = game.get(targetSquare);
            if (p && p.color === casterColor && (p.type === 'r' || p.type === 'b' || p.type === 'n')) {
              game.remove(targetSquare);
              game.put({ type: 'q', color: casterColor }, targetSquare);
              game.load(game.fen());
              if (window.sounds) window.sounds.play('castle');
              showToast(`👑 «Коронация»: ваша фигура на ${targetSquare.toUpperCase()} возвысилась до Ферзя!`, 6000);
            }
          }
          break;
      }
    }

    renderCardsHand();
    renderActiveDecrees();
    if (boardUI) boardUI.render();
    playCardBoardAnimation(card, animOpts);
  }

  function vaporizeDoomsdayPawn(victimColor) {
    const b = game.board();
    let targetPawnSq = null;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = b[r][c];
        if (p && p.color === victimColor && p.type === 'p') {
          targetPawnSq = String.fromCharCode(97 + c) + (8 - r);
          break;
        }
      }
      if (targetPawnSq) break;
    }
    if (targetPawnSq) {
      game.remove(targetPawnSq);
      game.load(game.fen());
      if (deckManager) deckManager.syncWithBoard(game);
      if (window.sounds) window.sounds.play('explosion');
      showToast(`⏳ «Судный День» настал: за пассивность пешка на ${targetPawnSq.toUpperCase()} стёрта в порошок!`, 6000);
      playCardBoardAnimation({ icon: '⏳', name: 'Судный День' }, {
        skipCastBeam: true,
        targetSquare: targetPawnSq,
        affectedSquares: [targetPawnSq],
        fxTheme: 'fire',
        label: '⏳ ИСПАРЕНИЕ!'
      });
    }
  }

  function checkDecreePenalties(moveResult, movedColor, currentPly = null) {
    if (gameVariant !== 'cards') return;
    const ply = (currentPly !== null && currentPly !== undefined) ? currentPly : totalMovesCount;

    // Check if movedColor violated any decrees set by opponent
    const opponent = movedColor === 'w' ? 'b' : 'w';
    const decrees = deckManager.activeDecrees.filter(d => d.owner === opponent);

    decrees.forEach(d => {
      // 1. Curse Knight
      if (d.id === 'curse_knight' && moveResult.piece === 'n') {
        deckManager.freezePiece(moveResult.to, movedColor, 1, ply, 'curse_knight');
        if (window.sounds) {
          window.sounds.play('curse_trigger');
          setTimeout(() => window.sounds.play('freeze'), 150);
        }
        if (movedColor === myColor) {
          showToast(`⚠️ «Оковы Кентавра»: вы походили Конём — ваш конь на ${moveResult.to.toUpperCase()} застыл во льду на 1 ход!`, 4500);
        } else {
          showToast(`⚔️ Ваш указ «Оковы Кентавра» сработал: конь соперника на ${moveResult.to.toUpperCase()} застыл во льду!`, 4500);
        }
      }

      // 2. Curse Rook
      if (d.id === 'curse_rook' && moveResult.piece === 'r') {
        if (d.owner === myColor) {
          if (window.sounds) window.sounds.play('card_draw');
          triggerCardDraw();
          showToast('🎁 Ваш указ «Осадный Налог» сработал: соперник походил Ладьёй, вы получаете +1 карту!');
        } else if (botDeckManager && d.owner === opponentColor) {
          botDeckManager.drawCard();
          showToast('⚠️ «Осадный Налог»: вы походили Ладьёй — соперник получил +1 бонусную карту!', 4500);
        }
      }

      // 3. Tax Castle
      if (d.id === 'tax_castle' && (moveResult.flags.includes('k') || moveResult.flags.includes('q'))) {
        deckManager.freezePiece(moveResult.to, movedColor, 1, ply, 'tax_castle');
        if (window.sounds) {
          window.sounds.play('curse_trigger');
          setTimeout(() => window.sounds.play('freeze'), 150);
        }
        if (movedColor === myColor) {
          showToast('⚠️ «Запрет на Бункер»: вы совершили рокировку — ваш Король застыл во льду на 1 ход!', 4500);
        } else {
          showToast('⚔️ Ваш указ «Запрет на Бункер» сработал: Король соперника застыл во льду за рокировку!', 4500);
        }
      }

      // 4. Blood Tribute
      if (d.id === 'blood_tribute' && moveResult.captured) {
        deckManager.freezePiece(moveResult.to, movedColor, 1, ply, 'blood_tribute');
        if (window.sounds) {
          window.sounds.play('curse_trigger');
          setTimeout(() => window.sounds.play('freeze'), 150);
        }
        if (movedColor === myColor) {
          showToast(`🩸 «Возмездие Крови»: вы взяли фигуру соперника — ваша атаковавшая фигура на ${moveResult.to.toUpperCase()} заморожена на 1 ход!`, 4500);
        } else {
          showToast(`🩸 Ваше «Возмездие Крови» сработало: фигура соперника на ${moveResult.to.toUpperCase()} заморожена за взятие!`, 4500);
        }
      }

      // 5. Explosive Trap
      if (d.id === 'explosive_trap') {
        const destRank = parseInt(moveResult.to[1], 10);
        const enteredHalf = (d.owner === 'w' && destRank <= 4) || (d.owner === 'b' && destRank >= 5);
        if (enteredHalf) {
          deckManager.freezePiece(moveResult.to, movedColor, 1, ply, 'explosive_trap');
          d.duration = 0;
          d.state = EFFECT_STATE.EXPIRED;
          if (window.sounds) {
            window.sounds.play('curse_trigger');
            setTimeout(() => window.sounds.play('freeze'), 150);
          }
          if (movedColor === myColor) {
            showToast(`💣 «Взрывная Ловушка»: вы шагнули на территорию врага — фигура на ${moveResult.to.toUpperCase()} застыла во льду!`, 4500);
          } else {
            showToast(`💣 Ваша «Взрывная Ловушка» сдетонировала: фигура соперника на ${moveResult.to.toUpperCase()} застыла во льду!`, 4500);
          }
        }
      }

      // 6. Gravity Well
      if (d.id === 'gravity_well' && ['d4', 'd5', 'e4', 'e5'].includes(moveResult.to)) {
        deckManager.freezePiece(moveResult.to, movedColor, 1, ply, 'gravity_well');
        if (window.sounds) {
          window.sounds.play('curse_trigger');
          setTimeout(() => window.sounds.play('freeze'), 150);
        }
        if (movedColor === myColor) {
          showToast(`🕳️ «Гравитационная Воронка»: вы вошли в центр — фигура на ${moveResult.to.toUpperCase()} скована во льду!`, 4500);
        } else {
          showToast(`🕳️ Ваша «Гравитационная Воронка» сработала: фигура соперника на ${moveResult.to.toUpperCase()} скована льдом!`, 4500);
        }
      }

      // 7. Curse Greed
      if (d.id === 'curse_greed' && moveResult.captured === 'p') {
        if (d.owner === myColor) {
          triggerCardDraw();
          if (botDeckManager && botDeckManager.hand.length > 0) botDeckManager.hand.splice(0, 1);
          showToast('💰 «Проклятие Жадности»: соперник взял пешку и потерял карту! Вы получаете +1 карту!', 4500);
        } else {
          if (deckManager.hand.length > 0) {
            deckManager.hand.splice(0, 1);
            renderCardsHand();
          }
          showToast('⚠️ «Проклятие Жадности»: вы взяли пешку соперника и потеряли карту из руки!', 4500);
        }
      }

      // 8. Ice Barrier (1-shot secret: freezes checking attacker)
      if (d.id === 'ice_barrier' && game.in_check()) {
        deckManager.freezePiece(moveResult.to, movedColor, 1, ply, 'ice_barrier');
        d.duration = 0;
        d.state = EFFECT_STATE.EXPIRED;
        if (window.sounds) {
          window.sounds.play('curse_trigger');
          setTimeout(() => window.sounds.play('freeze'), 150);
        }
        if (movedColor === myColor) {
          showToast(`❄️ «Ледяная Преграда» соперника: вы объявили шах, и фигура на ${moveResult.to.toUpperCase()} застыла во льду!`, 5000);
        } else {
          showToast(`❄️ Ваша «Ледяная Преграда» сработала: атаковавшая фигура соперника на ${moveResult.to.toUpperCase()} застыла во льду!`, 5000);
        }
      }

      // 9. Doomsday
      if (d.id === 'doomsday') {
        if (moveResult.captured) {
          d.duration = 0;
          d.state = EFFECT_STATE.EXPIRED;
          showToast(
            movedColor === myColor
              ? '⏳ «Судный День» предотвращён: вы совершили взятие!'
              : '⏳ Соперник совершил взятие и предотвратил ваш «Судный День»!',
            4500
          );
        } else if (d.duration <= 1) {
          vaporizeDoomsdayPawn(movedColor);
        }
      }
    });

    // Clean up any consumed 1-shot secrets immediately
    deckManager.activeDecrees = deckManager.activeDecrees.filter(d => d.duration > 0 && d.state !== EFFECT_STATE.EXPIRED);

    // Check Frostmourne capture aura (freezes adjacent enemy pieces)
    if (moveResult.captured && deckManager.hasFrostmourne && deckManager.hasFrostmourne(moveResult.from)) {
      const targetFile = moveResult.to.charCodeAt(0) - 97;
      const targetRank = parseInt(moveResult.to[1], 10);
      let frozenAdj = 0;
      const frozenAdjSq = [];
      for (let df = -1; df <= 1; df++) {
        for (let dr = -1; dr <= 1; dr++) {
          const f = targetFile + df;
          const r = targetRank + dr;
          if (f >= 0 && f < 8 && r >= 1 && r <= 8) {
            const adjSq = String.fromCharCode(97 + f) + r;
            if (adjSq === moveResult.to) continue;
            const adjPiece = game.get(adjSq);
            if (adjPiece && adjPiece.color === opponent && adjPiece.type !== 'k') {
              deckManager.freezePiece(adjSq, opponent, 1, ply, 'frostmourne');
              frozenAdjSq.push(adjSq);
              frozenAdj++;
            }
          }
        }
      }
      if (frozenAdj > 0) {
        if (window.sounds) window.sounds.play('freeze');
        showToast(`🗡️ «Ледяная Скорбь» заморозила ${frozenAdj} соседних фигур вокруг ${moveResult.to.toUpperCase()}!`);
        playCardBoardAnimation({ icon: '🗡️', name: 'Ледяная Скорбь' }, {
          skipCastBeam: true,
          targetSquare: moveResult.to,
          affectedSquares: frozenAdjSq,
          paths: frozenAdjSq.map(s => ({ from: moveResult.to, to: s })),
          fxTheme: 'ice',
          label: `🗡️ ЗАМОРОЗКА ×${frozenAdj}`
        });
      }
    }

    // Check Fire Trail burn
    if (deckManager.hasFireTrail && deckManager.hasFireTrail(moveResult.to)) {
      const ft = deckManager.fireTrails[moveResult.to];
      if (ft && ft.color !== movedColor && moveResult.piece !== 'k') {
        game.remove(moveResult.to);
        game.load(game.fen());
        deckManager.syncWithBoard(game);
        if (window.sounds) window.sounds.play('explosion');
        playCardBoardAnimation({ icon: '🔥', name: 'Огненный След' }, {
          skipCastBeam: true,
          targetSquare: moveResult.to,
          affectedSquares: [moveResult.to],
          fxTheme: 'fire',
          label: '🔥 СГОРЕЛА!'
        });
        if (movedColor === myColor) {
          showToast(`🔥 «Огненный След»: ваша фигура на ${moveResult.to.toUpperCase()} сгорела дотла в бушующем пламени!`, 5000);
        } else {
          showToast(`🔥 Фигура соперника на ${moveResult.to.toUpperCase()} сгорела в вашем «Огненном Следе»!`, 5000);
        }
      }
    }

    // Check Deadly Poison retaliation if captured piece was poisoned
    if (moveResult.captured && deckManager.hasDeadlyPoison && deckManager.hasDeadlyPoison(moveResult.to)) {
      game.remove(moveResult.to);
      game.load(game.fen());
      delete deckManager.deadlyPoisons[moveResult.to];
      deckManager.syncWithBoard(game);
      if (window.sounds) window.sounds.play('curse_trigger');
      playCardBoardAnimation({ icon: '🧪', name: 'Смертельный Яд' }, {
        skipCastBeam: true,
        targetSquare: moveResult.to,
        affectedSquares: [moveResult.to],
        fxTheme: 'poison',
        label: '🧪 ОТРАВЛЕН!'
      });
      if (movedColor === myColor) {
        showToast(`🧪 «Смертельный Яд»: ваша нападавшая фигура на ${moveResult.to.toUpperCase()} погибла от яда взятой пешки!`, 5000);
      } else {
        showToast(`🧪 Ваш «Смертельный Яд» сработал: фигура соперника на ${moveResult.to.toUpperCase()} уничтожена ядом!`, 5000);
      }
    }

    // Check forbidden square trigger (only enemy pieces trigger the trap)
    const trap = deckManager.forbiddenSquares[moveResult.to];
    if (trap && trap.byPlayer !== movedColor) {
      deckManager.freezePiece(moveResult.to, movedColor, 1, ply, 'forbidden_square');
      delete deckManager.forbiddenSquares[moveResult.to];
      const dIdx = deckManager.activeDecrees.findIndex(
        dec => dec.id === 'forbidden_square' && dec.owner === trap.byPlayer && (!dec.targetSquare || dec.targetSquare === moveResult.to)
      );
      if (dIdx !== -1) deckManager.activeDecrees.splice(dIdx, 1);
      if (window.sounds) window.sounds.play('freeze');
      playCardBoardAnimation({ icon: '☠️', name: 'Чёрная Метка' }, {
        skipCastBeam: true,
        targetSquare: moveResult.to,
        affectedSquares: [moveResult.to],
        fxTheme: 'ice',
        label: '☠️ ЛОВУШКА!'
      });
      if (movedColor === myColor) {
        showToast(`☠️ «Чёрная Метка»: ваша фигура наступила на проклятую клетку ${moveResult.to.toUpperCase()} и заморожена!`, 4500);
      } else {
        showToast(`☠️ Ваша ловушка «Чёрная Метка» сработала: фигура соперника на ${moveResult.to.toUpperCase()} заморожена!`, 4500);
      }
    }

    // Check King's Shield immunity if pawn or knight delivered check
    if (game.in_check() && (moveResult.piece === 'p' || moveResult.piece === 'n')) {
      const kingColor = game.turn();
      if (deckManager.kingsShield && deckManager.kingsShield[kingColor] > 0) {
        deckManager.freezePiece(moveResult.to, movedColor, 1, ply, 'kings_shield');
        if (window.sounds) {
          window.sounds.play('curse_trigger');
          setTimeout(() => window.sounds.play('freeze'), 150);
        }
        showToast(`✨ «Аура Стойкости»: Король защищён от шаха лёгкой фигуры! Нападавший на ${moveResult.to.toUpperCase()} застыл во льду!`, 4000);
      }
    }
  }

  function botAttemptCardPlay() {
    if (!botDeckManager || botDeckManager.hand.length === 0 || game.game_over()) return;
    if (Math.random() > 0.45) return;

    const botColor = opponentColor;
    const botMana = botColor === 'w' ? manaWhite : manaBlack;

    // Filter cards the bot can afford with current mana
    const affordableCards = botDeckManager.hand.filter(c => (c.manaCost || 1) <= botMana.current);
    if (affordableCards.length === 0) return;

    const card = affordableCards[Math.floor(Math.random() * affordableCards.length)];
    if (!card) return;

    const humanColor = myColor;

    if (card.type === 'decree') {
      if (card.id === 'forbidden_square') {
        const targetSquares = ['d4', 'e4', 'd5', 'e5', 'c5', 'f5', 'd3', 'e3'];
        const emptySq = targetSquares.find(sq => !game.get(sq) && !deckManager.forbiddenSquares[sq]);
        if (emptySq) {
          botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, emptySq, true);
        }
      } else {
        botDeckManager.removeCard(card.instanceId);
        applyCardEffect(card, null, true);
      }
      return;
    }

    // Spells
    switch (card.id) {
      case 'freeze_piece': {
        const b = game.board();
        let targetSq = null;
        let bestValue = -1;
        const valMap = { q: 9, r: 5, b: 3, n: 3, p: 1 };
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            const p = b[r][c];
            if (p && p.color === humanColor && p.type !== 'k') {
              const sq = String.fromCharCode(97 + c) + (8 - r);
              if (!deckManager.isPieceFrozen(sq) && valMap[p.type] > bestValue) {
                bestValue = valMap[p.type];
                targetSq = sq;
              }
            }
          }
        }
        if (targetSq) {
          botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, targetSq, true);
        }
        break;
      }

      case 'shadow_swap': {
        const b = game.board();
        let kSq = null, pSq = null;
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            const p = b[r][c];
            if (p && p.color === botColor) {
              const sq = String.fromCharCode(97 + c) + (8 - r);
              if (p.type === 'n' && !kSq) kSq = sq;
              if (p.type === 'p' && !pSq) pSq = sq;
            }
          }
        }
        if (kSq && pSq) {
          botDeckManager.removeCard(card.instanceId);
          applyShadowSwap(kSq, pSq, true, card);
        }
        break;
      }

      case 'smoke_screen': {
        const smokeCenters = ['d4', 'e4', 'd5', 'e5', 'c4'];
        const chosen = smokeCenters[Math.floor(Math.random() * smokeCenters.length)];
        botDeckManager.removeCard(card.instanceId);
        applyCardEffect(card, chosen, true);
        break;
      }

      case 'reinforcements': {
        const ranks = botColor === 'b' ? [8, 7] : [1, 2];
        let spawnSq = null;
        for (const r of ranks) {
          for (let c = 0; c < 8; c++) {
            const sq = String.fromCharCode(97 + c) + r;
            if (!game.get(sq)) {
              spawnSq = sq;
              break;
            }
          }
          if (spawnSq) break;
        }
        if (spawnSq) {
          botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, spawnSq, true);
        }
        break;
      }

      case 'infantry_march': {
        const b = game.board();
        let pawnToMarch = null;
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            const p = b[r][c];
            if (p && p.color === botColor && p.type === 'p') {
              const sq = String.fromCharCode(97 + c) + (8 - r);
              const forwardRank = botColor === 'w' ? (8 - r) + 1 : (8 - r) - 1;
              if (forwardRank >= 1 && forwardRank <= 8) {
                const fwdSq = String.fromCharCode(97 + c) + forwardRank;
                if (!game.get(fwdSq)) {
                  pawnToMarch = sq;
                  break;
                }
              }
            }
          }
          if (pawnToMarch) break;
        }
        if (pawnToMarch) {
          botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, pawnToMarch, true);
        }
        break;
      }

      case 'alchemist_gold': {
        botDeckManager.removeCard(card.instanceId);
        botDeckManager.drawCard();
        botDeckManager.drawCard();
        applyCardEffect(card, null, true);
        break;
      }

      case 'divine_shield':
      case 'iron_guard': {
        const b = game.board();
        let targetSq = null;
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            const p = b[r][c];
            if (p && p.color === botColor && ['q', 'r', 'n', 'b'].includes(p.type)) {
              targetSq = String.fromCharCode(97 + c) + (8 - r);
              break;
            }
          }
          if (targetSq) break;
        }
        if (targetSq) {
          botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, targetSq, true);
        }
        break;
      }

      case 'polymorph': {
        const b = game.board();
        let targetSq = null;
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            const p = b[r][c];
            if (p && p.color === humanColor && ['q', 'r', 'b', 'n'].includes(p.type)) {
              targetSq = String.fromCharCode(97 + c) + (8 - r);
              if (p.type === 'q') break; // Prioritize queen!
            }
          }
        }
        if (targetSq) {
          botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, targetSq, true);
        }
        break;
      }

      case 'meteor_strike': {
        const b = game.board();
        let targetSq = null;
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            const p = b[r][c];
            if (p && p.color === humanColor && ['n', 'b', 'p'].includes(p.type)) {
              targetSq = String.fromCharCode(97 + c) + (8 - r);
              if (p.type === 'n' || p.type === 'b') break;
            }
          }
        }
        if (targetSq) {
          botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, targetSq, true);
        }
        break;
      }

      case 'blessing_kings':
      case 'deadly_poison': {
        const b = game.board();
        let pawnSq = null;
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            const p = b[r][c];
            if (p && p.color === botColor && p.type === 'p') {
              pawnSq = String.fromCharCode(97 + c) + (8 - r);
              break;
            }
          }
          if (pawnSq) break;
        }
        if (pawnSq) {
          botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, pawnSq, true);
        }
        break;
      }

      case 'confusion_step': {
        const b = game.board();
        let targetSq = null;
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            const p = b[r][c];
            if (p && p.color === humanColor && p.type !== 'k') {
              targetSq = String.fromCharCode(97 + c) + (8 - r);
              break;
            }
          }
        }
        if (targetSq) {
          botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, targetSq, true);
        }
        break;
      }

      case 'resurrection': {
        const backRank = botColor === 'b' ? 8 : 1;
        let emptySq = null;
        for (let c = 0; c < 8; c++) {
          const sq = String.fromCharCode(97 + c) + backRank;
          if (!game.get(sq)) {
            emptySq = sq;
            break;
          }
        }
        if (emptySq) {
          botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, emptySq, true);
        }
        break;
      }

      case 'frostmourne': {
        const b = game.board();
        let targetSq = null;
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            const p = b[r][c];
            if (p && p.color === botColor && (p.type === 'q' || p.type === 'r' || p.type === 'n' || p.type === 'b')) {
              targetSq = String.fromCharCode(97 + c) + (8 - r);
              break;
            }
          }
          if (targetSq) break;
        }
        if (targetSq) {
          botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, targetSq, true);
        }
        break;
      }

      case 'chain_lightning': {
        const b = game.board();
        let targetSq = null;
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            const p = b[r][c];
            if (p && p.color === humanColor && p.type !== 'k') {
              targetSq = String.fromCharCode(97 + c) + (8 - r);
              break;
            }
          }
          if (targetSq) break;
        }
        if (targetSq) {
          botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, targetSq, true);
        }
        break;
      }

      case 'shadow_bolt': {
        const b = game.board();
        let targetSq = null;
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            const p = b[r][c];
            if (p && p.color === humanColor && p.type !== 'k') {
              const rank = 8 - r;
              const backRank = humanColor === 'w' ? rank - 1 : rank + 1;
              if (backRank >= 1 && backRank <= 8) {
                const backSq = String.fromCharCode(97 + c) + backRank;
                if (!game.get(backSq)) {
                  targetSq = String.fromCharCode(97 + c) + rank;
                  break;
                }
              }
            }
          }
          if (targetSq) break;
        }
        if (targetSq) {
          botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, targetSq, true);
        }
        break;
      }

      case 'arrow_volley': {
        let countR4 = 0, countR5 = 0;
        const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
        files.forEach(f => {
          const p4 = game.get(f + '4');
          if (p4 && p4.color === humanColor && p4.type === 'p') countR4++;
          const p5 = game.get(f + '5');
          if (p5 && p5.color === humanColor && p5.type === 'p') countR5++;
        });
        const targetSq = countR5 > countR4 ? 'e5' : (countR4 > 0 ? 'e4' : null);
        if (targetSq) {
          botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, targetSq, true);
        }
        break;
      }

      case 'healing_prayer': {
        botDeckManager.removeCard(card.instanceId);
        applyCardEffect(card, null, true);
        break;
      }

      case 'coronation': {
        const b = game.board();
        let targetSq = null;
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            const p = b[r][c];
            if (p && p.color === botColor && (p.type === 'r' || p.type === 'b' || p.type === 'n')) {
              targetSq = String.fromCharCode(97 + c) + (8 - r);
              break;
            }
          }
          if (targetSq) break;
        }
        if (targetSq) {
          botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, targetSq, true);
        }
        break;
      }

      case 'kings_gambit': {
        const b = game.board();
        let targetSq = null;
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            const p = b[r][c];
            if (p && p.color === botColor && p.type === 'r') {
              targetSq = String.fromCharCode(97 + c) + (8 - r);
              break;
            }
          }
          if (targetSq) break;
        }
        if (targetSq) {
          botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, targetSq, true);
        }
        break;
      }

      case 'fire_trail': {
        const candidates = ['d4', 'e4', 'd5', 'e5', 'c5', 'f5', 'c4', 'f4'];
        const emptySq = candidates.find(sq => !game.get(sq) && !deckManager.hasFireTrail(sq));
        if (emptySq) {
          botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, emptySq, true);
        }
        break;
      }

      default: {
        if (!card.requiresTarget) {
          botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, null, true);
        }
        break;
      }
    }
  }

  function handleLocalMove(moveResult) {
    const movedColor = moveResult.color;
    totalMovesCount++;
    if (window.logger) {
      window.logger.move(movedColor, moveResult, game.fen(), false);
    }
    updateGameUI(moveResult);

    // State Pattern Turn Transition: MOVED ("Походил")
    if (deckManager && deckManager.turnState) {
      deckManager.turnState.onMoveExecuted(movedColor, totalMovesCount);
    }

    // Check decree penalties on moved player
    checkDecreePenalties(moveResult, movedColor, totalMovesCount);

    // Migrate surviving piece buffs (shield, poison, polymorph, frostmourne) from old square to destination
    if (gameVariant === 'cards' && deckManager && typeof deckManager.movePieceBuffs === 'function') {
      const pieceAfter = game.get(moveResult.to);
      if (pieceAfter && pieceAfter.color === movedColor) {
        deckManager.movePieceBuffs(moveResult.from, moveResult.to);
      }
      if (boardUI) boardUI.render();
    }

    // Play move or capture sound
    if (moveResult.captured) {
      window.sounds.play('capture');
    } else if (moveResult.flags.includes('k') || moveResult.flags.includes('q')) {
      window.sounds.play('castle');
    } else {
      window.sounds.play('move');
    }

    if (game.in_check()) {
      window.sounds.play('check');
    }

    // Network transmission
    if (mode === 'online') {
      network.sendMove(moveResult.from, moveResult.to, moveResult.promotion, timerWhite, timerBlack, game.fen(), totalMovesCount);
    }

    // Check game over
    if (game.game_over()) {
      checkGameOver();
      return;
    }

    if (gameVariant === 'cards') {
      // Hearthstone turn flow: record that piece moved this turn.
      // Player can now play more cards or click "Завершить ход" (or wait for 60s timer).
      hasMovedThisTurn = true;
      updateTurnTimerUI(currentTurnPlayer);
      updateTimerDisplay();
      renderCardsHand();
      renderActiveDecrees();
      return;
    }

    // Classic Mode: instant progression
    deckManager.tickTurn(movedColor, totalMovesCount, game);
    advanceTurnMana(game.turn());
    renderCardsHand();
    renderActiveDecrees();

    // Bot move trigger in classic mode
    if (mode === 'bot' && game.turn() === opponentColor) {
      setTimeout(() => {
        const botMove = bot.getBestMove(game, botDifficulty, null);
        if (botMove) {
          const res = game.move(botMove);
          boardUI.lastMove = { from: res.from, to: res.to };
          boardUI.render();
          handleLocalMove(res);
        } else {
          checkGameOver();
        }
      }, 550);
    }
  }

  function handleRemoteMove(data) {
    totalMovesCount++;
    if (window.logger) {
      window.logger.move(opponentColor, { from: data.from, to: data.to, promotion: data.promotion }, data.fen, true);
    }
    let res = game.move({
      from: data.from,
      to: data.to,
      promotion: data.promotion || 'q'
    });

    // If move was rejected locally (desync recovery), recover using authoritative FEN
    if (!res && data.fen) {
      if (window.logger) {
        window.logger.warn('DESYNC', 'Локальный движок не нашел легальный ход, восстанавливаем состояние по FEN', {
          data,
          localFenBefore: game.fen(),
          targetFen: data.fen,
          turn: game.turn()
        });
      }
      console.warn('Remote move failed locally. Recovering state via FEN:', data);
      const loaded = game.load(data.fen);
      if (loaded) {
        res = {
          from: data.from,
          to: data.to,
          captured: false,
          flags: ''
        };
      }
    } else if (res && data.fen && game.fen() !== data.fen) {
      if (window.logger) {
        window.logger.info('DESYNC', 'Синхронизация микро-расхождений FEN с соперником', { targetFen: data.fen });
      }
      game.load(data.fen);
    }

    if (res) {
      boardUI.lastMove = { from: data.from, to: data.to };
      const movedColor = res.color || opponentColor;

      // State Pattern Turn Transition: MOVED ("Походил")
      if (deckManager && deckManager.turnState) {
        deckManager.turnState.onMoveExecuted(movedColor, totalMovesCount);
      }

      if (deckManager) {
        if (deckManager.frozenPieces && deckManager.frozenPieces[res.to]) delete deckManager.frozenPieces[res.to];
        if (deckManager.divineShields && deckManager.divineShields[res.to]) delete deckManager.divineShields[res.to];
        if (deckManager.ironGuards && deckManager.ironGuards[res.to]) delete deckManager.ironGuards[res.to];
        if (deckManager.polymorphedPieces && deckManager.polymorphedPieces[res.to]) delete deckManager.polymorphedPieces[res.to];
        if (deckManager.frostmournePieces && deckManager.frostmournePieces[res.to]) delete deckManager.frostmournePieces[res.to];
      }

      checkDecreePenalties(res, movedColor, totalMovesCount);

      if (gameVariant === 'cards') {
        if (deckManager && typeof deckManager.movePieceBuffs === 'function') {
          const pieceAfter = game.get(res.to);
          if (pieceAfter && pieceAfter.color === movedColor) {
            deckManager.movePieceBuffs(res.from, res.to);
          }
        }
        if (data.timeWhite !== undefined) timerWhite = data.timeWhite;
        if (data.timeBlack !== undefined) timerBlack = data.timeBlack;
        updateTimerDisplay();
        renderCardsHand();
        renderActiveDecrees();
        boardUI.render();
      } else {
        deckManager.tickTurn(movedColor, totalMovesCount, game);
        advanceTurnMana(game.turn());
        renderCardsHand();
        renderActiveDecrees();
        boardUI.render();
      }

      if (data.timeWhite !== undefined) timerWhite = data.timeWhite;
      if (data.timeBlack !== undefined) timerBlack = data.timeBlack;

      if (res.captured) {
        window.sounds.play('capture');
      } else if (res.flags && (res.flags.includes('k') || res.flags.includes('q'))) {
        window.sounds.play('castle');
      } else {
        window.sounds.play('move');
      }

      if (game.in_check()) {
        window.sounds.play('check');
      }

      updateGameUI(res);
      checkGameOver();
    } else {
      if (window.logger) {
        window.logger.error('DESYNC', 'КРИТИЧЕСКАЯ ОШИБКА: ход соперника полностью не удалось применить!', {
          data,
          currentFen: game.fen(),
          turn: game.turn()
        });
      }
      showToast('⚠️ Ошибка применения хода соперника! Лог записан (кнопка "Логи")', 6000);
      console.error('CRITICAL: Remote move completely failed to apply!', data);
    }
  }

  function updateGameUI(lastMoveObj) {
    updateTimerDisplay();
    updateMoveHistory(lastMoveObj);
    updateCapturedPieces();
  }

  function updateMoveHistory(lastMove) {
    if (!lastMove) return;
    const history = game.history({ verbose: true });
    moveHistoryEl.innerHTML = '';

    for (let i = 0; i < history.length; i += 2) {
      const moveNum = Math.floor(i / 2) + 1;
      const whiteMove = history[i] ? history[i].san : '';
      const blackMove = history[i + 1] ? history[i + 1].san : '';

      const row = document.createElement('div');
      row.className = 'history-row';
      row.innerHTML = `
        <span class="num">${moveNum}.</span>
        <span class="move white-move">${whiteMove}</span>
        <span class="move black-move">${blackMove}</span>
      `;
      moveHistoryEl.appendChild(row);
    }
    moveHistoryEl.scrollTop = moveHistoryEl.scrollHeight;
  }

  function updateCapturedPieces() {
    const counts = { p: 8, n: 2, b: 2, r: 2, q: 1 };
    const board = game.board();

    const currentPieces = { w: { p:0, n:0, b:0, r:0, q:0 }, b: { p:0, n:0, b:0, r:0, q:0 } };
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = board[r][c];
        if (piece && piece.type !== 'k') {
          currentPieces[piece.color][piece.type]++;
        }
      }
    }

    const capturedW = [];
    const capturedB = [];
    const pieceValues = { p: 1, n: 3, b: 3, r: 5, q: 9 };
    let scoreW = 0, scoreB = 0;

    ['q', 'r', 'b', 'n', 'p'].forEach(type => {
      const lostW = counts[type] - currentPieces.w[type];
      for (let i = 0; i < lostW; i++) {
        capturedW.push(type);
        scoreB += pieceValues[type];
      }
      const lostB = counts[type] - currentPieces.b[type];
      for (let i = 0; i < lostB; i++) {
        capturedB.push(type);
        scoreW += pieceValues[type];
      }
    });

    const renderPieceIcons = (container, pieces, color) => {
      container.innerHTML = pieces.map(type => `<span class="captured-icon">${getPieceSvg(type, color)}</span>`).join('');
    };

    if (myColor === 'w') {
      renderPieceIcons(capturedTopEl, capturedW, 'w');
      renderPieceIcons(capturedBottomEl, capturedB, 'b');
    } else {
      renderPieceIcons(capturedTopEl, capturedB, 'b');
      renderPieceIcons(capturedBottomEl, capturedW, 'w');
    }

    const diff = scoreW - scoreB;
    if (diff === 0) {
      materialAdvantageEl.textContent = '';
    } else {
      const advColor = diff > 0 ? '+' : '';
      materialAdvantageEl.textContent = `${advColor}${diff}`;
    }
  }

  function checkGameOver() {
    if (gameEnded) return;
    let isCheckmate = game.in_checkmate();
    let isStalemate = game.in_stalemate();

    if (gameVariant === 'cards') {
      const defendingColor = game.turn();
      const currentDeck = (mode === 'bot' && defendingColor === opponentColor) ? botDeckManager : deckManager;

      // In cards mode, if threatened with mate, give player with cards a chance to cast a spell!
      if (isCheckmate) {
        if (defendingColor === myColor && currentDeck && currentDeck.hand && currentDeck.hand.length > 0) {
          showToast('⚠️ ВАМ УГРОЖАЕТ МАТ! Используйте карту из руки (например, заморозьте фигуру), чтобы спастись!', 6000);
          return;
        }
        if (mode === 'online' && defendingColor === opponentColor) {
          showToast('⚠️ Сопернику угрожает мат. Ожидание хода или применения заклинания...', 3500);
          return;
        }
      }

      if (!isCheckmate && !isStalemate) {
        const allMoves = game.moves({ verbose: true });
        if (allMoves.length > 0) {
          const playable = allMoves.filter(m => !deckManager.isPieceFrozen(m.from));
          if (playable.length === 0) {
            if (game.in_check()) {
              if (defendingColor === myColor && currentDeck && currentDeck.hand && currentDeck.hand.length > 0) {
                showToast('⚠️ Все ходы заблокированы льдом! Сыграйте карту, чтобы спастись!', 6000);
                return;
              }
              isCheckmate = true;
            } else {
              isStalemate = true;
            }
          }
        }
      }
    }

    if (isCheckmate) {
      const winner = game.turn() === 'w' ? 'Чёрные' : 'Белые';
      endGame('Шах и мат!', `Победили: ${winner}`);
    } else if (isStalemate) {
      endGame('Ничья!', 'Пат — нет ходов.');
    } else if (game.in_threefold_repetition()) {
      endGame('Ничья!', 'Троекратное повторение ходов.');
    } else if (game.insufficient_material()) {
      endGame('Ничья!', 'Недостаточно материала для мата.');
    } else if (game.in_draw()) {
      endGame('Ничья!', 'Правило 50 ходов.');
    }
  }

  function endGame(title, desc) {
    gameEnded = true;
    stopTimer();
    stopTurnTimer();
    hideCardHistoryTooltip();
    let outcome = 'win';
    const lowerTitle = (title || '').toLowerCase();
    const lowerDesc = (desc || '').toLowerCase();
    const myWord = myColor === 'w' ? 'белые' : 'чёрные';
    if (lowerTitle.includes('ничья')) {
      outcome = 'draw';
    } else if (lowerTitle.includes('пораж') || (lowerDesc.includes('побед') && !lowerDesc.includes(myWord))) {
      outcome = 'loss';
    }
    if (window.sounds) {
      window.sounds.play(outcome === 'draw' ? 'draw' : (outcome === 'loss' ? 'defeat' : 'victory'));
    }
    if (window.monetization) {
      const rewardRes = window.monetization.recordMatchFinished(outcome);
      lastMatchReward = rewardRes.reward;
      doubleRewardClaimed = false;
      const rewardLineEl = document.getElementById('gameover-coins-earned');
      const btnDouble = document.getElementById('btn-double-reward-ad');
      if (rewardLineEl) {
        rewardLineEl.textContent = `🪙 Награда за партию: +${rewardRes.reward} монет`;
      }
      if (btnDouble) {
        btnDouble.classList.remove('hidden');
        btnDouble.disabled = false;
        btnDouble.textContent = `🎬 Удвоить награду (+${rewardRes.reward * 2} 🪙 за рекламу)`;
      }
      refreshMonetizationUI();
    }
    gameOverTitle.textContent = title;
    gameOverDesc.textContent = desc;
    modalGameOver.classList.remove('hidden');

    if (window.logger) {
      window.logger.info('GAME', `Партия завершена: ${title} (${desc})`, {
        turn: game.turn(),
        inCheck: game.in_check(),
        inCheckmate: game.in_checkmate(),
        fen: game.fen(),
        totalMoves: totalMovesCount
      });
    }
  }

  function startNewGame(config) {
    game.reset();
    gameEnded = false;
    if (game && typeof game.set_freeze_fn === 'function') {
      game.set_freeze_fn((sq) => (gameVariant === 'cards' && deckManager) ? deckManager.isPieceFrozen(sq) : false);
    }
    modalGameOver.classList.add('hidden');
    moveHistoryEl.innerHTML = '';
    chatMessagesEl.innerHTML = '';

    gameVariant = config.variant || gameVariantSelect.value;
    botMulliganUsed = false;
    applyMonetizationBoardAndPieces();
    deckManager.reset();
    deckManager.turnState.onTurnStart('w', 0);
    totalMovesCount = 0;
    cancelTargeting();

    timeInitial = config.time || 600;
    timerWhite = timeInitial;
    timerBlack = timeInitial;

    myColor = config.myColor || 'w';
    opponentColor = myColor === 'w' ? 'b' : 'w';

    if (window.logger) {
      window.logger.info('GAME', `Старт партии: Вы играете за [${myColor === 'w' ? 'Белые' : 'Чёрные'}], режим: ${mode}`, {
        config,
        time: timeInitial,
        variant: gameVariant
      });
    }

    nameBottomEl.textContent = `${myName} (${myColor === 'w' ? 'Белые' : 'Чёрные'})`;
    nameTopEl.textContent = `${opponentName} (${opponentColor === 'w' ? 'Белые' : 'Чёрные'})`;

    if (!boardUI) {
      initBoard();
    } else {
      boardUI.setOrientation(myColor);
      boardUI.deckManager = gameVariant === 'cards' ? deckManager : null;
      boardUI.options.deckManager = boardUI.deckManager;
      boardUI.options.playerColor = (mode === 'online' || mode === 'bot') ? myColor : null;
      boardUI.options.hasMovedThisTurn = () => hasMovedThisTurn && gameVariant === 'cards';
      boardUI.setGame(game);
    }

    if (gameVariant === 'cards') {
      cardPlayHistory.length = 0;
      renderCardHistory();
      hasMovedThisTurn = false;
      currentTurnPlayer = 'w';
      manaWhite = { current: 1, max: 1, turnCount: 1 };
      manaBlack = { current: 1, max: 1, turnCount: 1 };

      const activeDeck = (typeof window.DeckStorage !== 'undefined') ? window.DeckStorage.getActiveDeck() : null;
      const activeCardIds = (config && config.deckCards) ? config.deckCards : (activeDeck ? activeDeck.cards : null);
      deckManager = new CardDeckManager(activeCardIds);
      deckManager.initMana(1);
      if (boardUI) {
        boardUI.deckManager = deckManager;
        boardUI.options.deckManager = deckManager;
      }

      // Deal 2 starting cards
      deckManager.drawCard();
      deckManager.drawCard();
      if (mode === 'bot') {
        const botPreset = (typeof window.DeckStorage !== 'undefined') ? window.DeckStorage.getRandomPreset() : null;
        botDeckManager = new CardDeckManager(botPreset ? botPreset.cards : null);
        botDeckManager.initMana(1);
        botDeckManager.drawCard();
        botDeckManager.drawCard();
      } else {
        botDeckManager = null;
      }
      updateManaDisplay();
      renderCardsHand();
      renderActiveDecrees();
      startTurnTimer('w');
    } else {
      if (cardHistorySidebar) cardHistorySidebar.classList.add('hidden');
      if (turnTimerDock) turnTimerDock.classList.add('hidden');
      stopTurnTimer();
      botDeckManager = null;
      updateManaDisplay();
      renderCardsHand();
      renderActiveDecrees();
    }

    updateTimerDisplay();
    updateCapturedPieces();
    switchScreen(screenGame);
    startTimer();
  }

  // --- Online Multiplayer Setup ---
  btnCreateOnline.addEventListener('click', async () => {
    mode = 'online';
    const chosenSide = selectColor.value; // 'w', 'b', 'random'
    let hostSide = chosenSide;
    if (hostSide === 'random') {
      hostSide = Math.random() < 0.5 ? 'w' : 'b';
    }
    const guestSide = hostSide === 'w' ? 'b' : 'w';
    const timeVal = parseInt(selectTimeControl.value, 10);
    const chosenVariant = gameVariantSelect.value;

    const roomCode = network.generateRoomCode();
    const config = {
      time: timeVal,
      variant: chosenVariant,
      hostSide: hostSide,
      guestSide: guestSide
    };
    pendingOnlineConfig = config;

    displayRoomCode.textContent = roomCode;
    const shareUrl = `${window.location.origin}${window.location.pathname}#${roomCode}`;
    displayRoomLink.value = shareUrl;

    switchScreen(screenWaiting);

    try {
      await network.createRoom(roomCode, config);
      showToast(`Комната создана! Код: ${roomCode}`);
    } catch (err) {
      showToast('Ошибка создания комнаты. Попробуйте еще раз.');
      switchScreen(screenLobby);
    }
  });

  btnJoinOnline.addEventListener('click', async () => {
    let raw = inputJoinCode.value.trim();
    if (!raw) {
      showToast('Введите код комнаты или вставьте ссылку-приглашение!');
      return;
    }
    // Extract code if user pasted a full URL (e.g. https://.../?room=ABC123)
    let code = raw.toUpperCase();
    if (code.includes('ROOM=')) {
      const m = code.match(/ROOM=([A-Z0-9]+)/i);
      if (m) code = m[1].toUpperCase();
    }
    code = code.replace(/[^A-Z0-9]/g, '');
    if (code.length > 6) code = code.slice(-6);

    if (code.length < 4) {
      showToast('Неверный код комнаты! Код состоит из 6 символов.');
      return;
    }
    joinOnlineRoom(code);
  });

  if (inputJoinCode) {
    inputJoinCode.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        btnJoinOnline.click();
      }
    });
  }

  async function joinOnlineRoom(code) {
    mode = 'online';
    showToast(`Подключение к комнате ${code}...`);
    try {
      await network.joinRoom(code);
    } catch (err) {
      showToast('Не удалось подключиться к комнате. Проверьте код.');
    }
  }

  btnCopyLink.addEventListener('click', () => {
    displayRoomLink.select();
    navigator.clipboard.writeText(displayRoomLink.value).then(() => {
      showToast('Ссылка скопирована в буфер обмена!');
    }).catch(() => {
      document.execCommand('copy');
      showToast('Ссылка скопирована!');
    });
  });

  btnCancelWait.addEventListener('click', () => {
    network.cleanup();
    switchScreen(screenLobby);
  });

  // Network Events
  network.on('connected', (info) => {
    window.sounds.play('notify');
    showToast('Соперник подключился!');
    if (window.logger) {
      window.logger.info('NETWORK', 'Соперник подключился (event connected)', info);
    }
    if (!info.isHost) {
      // Guest waiting for host init packet
    } else {
      // Host starts game using deterministic config
      const chosenSide = pendingOnlineConfig ? pendingOnlineConfig.hostSide : (selectColor.value === 'random' ? 'w' : selectColor.value);
      const chosenVariant = pendingOnlineConfig ? pendingOnlineConfig.variant : gameVariantSelect.value;
      const timeVal = pendingOnlineConfig ? pendingOnlineConfig.time : parseInt(selectTimeControl.value, 10);

      const gameConfig = {
        time: timeVal,
        variant: chosenVariant,
        myColor: chosenSide
      };
      startNewGame(gameConfig);
    }
  });

  network.on('init', (config) => {
    // Guest receives init packet from host
    if (window.logger) {
      window.logger.info('NETWORK', 'Гость получил init конфигурацию', config);
    }
    startNewGame({
      time: config.time,
      variant: config.variant,
      myColor: config.guestSide
    });
  });

  network.on('cardPlay', (data) => {
    if (data.action === 'shadow_swap' && data.extraData) {
      applyShadowSwap(data.extraData.knightSq, data.extraData.pawnSq, true, data.card);
    } else if (data.action === 'void_teleport' && data.extraData) {
      applyVoidTeleport(data.extraData.fromSq, data.extraData.toSq, true, data.card);
    } else {
      applyCardEffect(data.card, data.targetSquare, true);
    }
    if (data.fen && game.fen() !== data.fen) {
      console.warn('Syncing board FEN with remote card state:', data.fen);
      game.load(data.fen);
      if (boardUI) boardUI.render();
    }
  });

  network.on('move', (data) => {
    handleRemoteMove(data);
  });

  network.on('endTurn', (data) => {
    if (gameVariant !== 'cards') return;
    if (game.turn() === opponentColor) {
      totalMovesCount++;
    }
    if (data && data.fen && game.fen() !== data.fen) {
      game.load(data.fen);
    }
    if (deckManager) {
      deckManager.tickTurn(opponentColor, totalMovesCount, game);
    }
    currentTurnPlayer = myColor;
    advanceTurnMana(myColor);
    hasMovedThisTurn = false;
    startTurnTimer(myColor);
    renderCardsHand();
    renderActiveDecrees();
    updateTimerDisplay();
    updateCapturedPieces();
    if (boardUI) {
      boardUI.selectedSquare = null;
      boardUI.legalMoves = [];
      boardUI.render();
    }
  });

  network.on('chat', (data) => {
    window.sounds.play('notify');
    appendChatMessage(data.sender, data.text);
  });

  network.on('drawOffer', async () => {
    window.sounds.play('notify');
    if (await showAppConfirm('Ничья', 'Соперник предлагает ничью. Согласиться?', 'Согласиться')) {
      network.sendDrawAccept();
      endGame('Ничья!', 'Игроки согласились на ничью.');
    } else {
      network.sendDrawDecline();
    }
  });

  network.on('drawAccept', () => {
    endGame('Ничья!', 'Соперник принял предложение о ничьей.');
  });

  network.on('drawDecline', () => {
    showToast('Соперник отклонил предложение о ничьей.');
  });

  network.on('resign', () => {
    endGame('Победа!', 'Соперник сдался.');
  });

  network.on('rematchOffer', async () => {
    if (await showAppConfirm('Реванш', 'Соперник предлагает реванш! Сыграть снова?', 'Играть')) {
      const newColor = myColor === 'w' ? 'b' : 'w';
      network.sendRematchAccept({ time: timeInitial, hostSide: newColor, guestSide: myColor });
      startNewGame({ time: timeInitial, myColor: newColor });
    }
  });

  network.on('rematchAccept', (data) => {
    const newColor = myColor === 'w' ? 'b' : 'w';
    startNewGame({ time: timeInitial, myColor: newColor });
  });

  network.on('disconnected', () => {
    if (window.logger) {
      window.logger.warn('NETWORK', 'Событие network.disconnected: соединение разорвано', { mode, gameEnded });
    }
    if (mode === 'online' && !gameEnded && !game.game_over()) {
      endGame('Победа!', 'Соперник отключился от игры. Вам автоматически засчитана техническая победа!');
    } else {
      showToast('Соперник отключился.');
    }
  });

  network.on('error', (err) => {
    if (window.logger) {
      window.logger.error('NETWORK', `Сетевая ошибка PeerJS/WebRTC: ${err.type || err.message || err}`, err);
    }
    showToast(`⚠️ Ошибка сети: ${err.type || 'Сбой соединения'}. Лог сохранён (кнопка "Логи")`, 5000);
  });

  // --- Single Player vs Bot ---
  btnPlayBot.addEventListener('click', () => {
    mode = 'bot';
    botDifficulty = selectBotLevel.value;
    opponentName = `Бот (${botDifficulty.toUpperCase()})`;
    const timeVal = parseInt(selectTimeControl.value, 10);

    let side = selectColor.value;
    if (side === 'random') side = Math.random() < 0.5 ? 'w' : 'b';

    startNewGame({
      time: timeVal,
      variant: gameVariantSelect.value,
      myColor: side
    });

    if (side === 'b') {
      if (gameVariant === 'cards') {
        startTurnTimer('w');
        executeBotTurnSequence();
      } else {
        setTimeout(() => {
          const botMove = bot.getBestMove(game, botDifficulty, null);
          if (botMove) {
            const res = game.move(botMove);
            boardUI.lastMove = { from: res.from, to: res.to };
            boardUI.render();
            handleLocalMove(res);
          } else {
            checkGameOver();
          }
        }, 500);
      }
    }
  });

  // --- Pass & Play Mode ---
  btnPassPlay.addEventListener('click', () => {
    mode = 'pass';
    myName = 'Игрок 1';
    opponentName = 'Игрок 2';
    const timeVal = parseInt(selectTimeControl.value, 10);

    startNewGame({
      time: timeVal,
      variant: gameVariantSelect.value,
      myColor: 'w'
    });
  });

  // --- Game Controls & Menu Handlers ---
  async function handleResign() {
    toggleGameMenu(true);
    if (game.game_over()) return;
    if (await showAppConfirm('Сдаться', 'Вы уверены, что хотите сдаться?', 'Сдаться', true)) {
      if (mode === 'online') network.sendResign(myColor);
      endGame('Поражение', 'Вы сдались.');
    }
  }

  function handleOfferDraw() {
    toggleGameMenu(true);
    if (mode === 'online') {
      network.sendDrawOffer();
      showToast('Предложение ничьей отправлено сопернику...');
    } else {
      endGame('Ничья!', 'По согласию сторон.');
    }
  }

  function handleFlipBoard() {
    toggleGameMenu(true);
    if (boardUI) boardUI.flip();
  }

  function handleToggleSound() {
    toggleGameMenu(true);
    const isMuted = window.sounds.toggleMute();
    btnToggleMute.innerHTML = isMuted ? '🔇' : '🔊';
    if (menuItemSound) {
      menuItemSound.innerHTML = isMuted ? '🔇 Звук: Выкл' : '🔊 Звук: Вкл';
    }
    showToast(isMuted ? 'Звук выключен' : 'Звук включен');
  }

  async function handleLeaveGame() {
    toggleGameMenu(true);
    const isLiveOnline = (mode === 'online' && !gameEnded && network && network.isConnected());
    if (!isLiveOnline || await showAppConfirm('Выйти в лобби', 'Покинуть онлайн-партию и вернуться в главное меню?', 'Выйти', true)) {
      if (isLiveOnline) {
        try { network.sendResign(myColor); } catch(e){}
      }
      stopTimer();
      try { network.cleanup(); } catch(e){}
      if (modalGameOver) modalGameOver.classList.add('hidden');
      if (window.monetization && gameEnded) {
        await window.monetization.maybeShowPostMatchInterstitial();
      }
      switchScreen(screenLobby);
      showToast('🏠 Вы вернулись в главное меню');
    }
  }

  // Sidebar Controls
  if (btnResign) btnResign.addEventListener('click', handleResign);
  if (btnOfferDraw) btnOfferDraw.addEventListener('click', handleOfferDraw);
  if (btnFlipBoard) btnFlipBoard.addEventListener('click', handleFlipBoard);
  if (btnLeaveGame) btnLeaveGame.addEventListener('click', handleLeaveGame);
  if (btnToggleMute) btnToggleMute.addEventListener('click', handleToggleSound);

  // Top HUD Dropdown Menu Items
  if (btnGameMenuToggle) {
    btnGameMenuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleGameMenu();
    });
  }
  if (menuItemResign) menuItemResign.addEventListener('click', handleResign);
  if (menuItemDraw) menuItemDraw.addEventListener('click', handleOfferDraw);
  if (menuItemFlip) menuItemFlip.addEventListener('click', handleFlipBoard);
  if (menuItemSound) menuItemSound.addEventListener('click', handleToggleSound);
  if (menuItemLeave) menuItemLeave.addEventListener('click', handleLeaveGame);
  if (menuItemLogs) {
    menuItemLogs.addEventListener('click', () => {
      toggleGameMenu(true);
      btnOpenLogs.click();
    });
  }

  // Cards Inventory Trigger & Modal Controls
  if (btnOpenCardsInv) {
    btnOpenCardsInv.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleCardsInventory();
    });
  }
  if (btnCloseInventory) {
    btnCloseInventory.addEventListener('click', closeCardsInventory);
  }
  if (inventoryBackdrop) {
    inventoryBackdrop.addEventListener('click', closeCardsInventory);
  }

  // Active Effects Modal Controls
  if (btnOpenEffectsModal) {
    btnOpenEffectsModal.addEventListener('click', (e) => {
      e.stopPropagation();
      const allEffects = getAllActiveEffects();
      if (allEffects.length > 0) openEffectDetailsModal(allEffects[0], allEffects);
    });
  }
  if (btnCloseEffectModal) btnCloseEffectModal.addEventListener('click', closeEffectDetailsModal);
  if (btnEffectModalOk) btnEffectModalOk.addEventListener('click', closeEffectDetailsModal);
  if (effectModalBackdrop) effectModalBackdrop.addEventListener('click', closeEffectDetailsModal);

  // Rules & Spell Book Modal Controls
  if (btnOpenRulesHeader) btnOpenRulesHeader.addEventListener('click', () => openRulesModal());
  if (btnOpenRulesLobby) btnOpenRulesLobby.addEventListener('click', () => openRulesModal());
  if (menuItemRules) {
    menuItemRules.addEventListener('click', () => {
      toggleGameMenu(true);
      openRulesModal();
    });
  }
  if (btnOpenRulesInv) {
    btnOpenRulesInv.addEventListener('click', (e) => {
      e.stopPropagation();
      openRulesModal('spellbook');
    });
  }
  if (btnCloseRules) btnCloseRules.addEventListener('click', closeRulesModal);
  if (btnCloseRulesOk) btnCloseRulesOk.addEventListener('click', closeRulesModal);
  if (modalRules) {
    modalRules.addEventListener('click', (e) => {
      if (e.target === modalRules) closeRulesModal();
    });
  }
  if (rulesTabBtns) {
    rulesTabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tab');
        if (tab) switchRulesTab(tab);
      });
    });
  }

  // Spellbook Search & Filters
  const spellbookSearchInput = document.getElementById('spellbook-search-input');
  if (spellbookSearchInput) {
    spellbookSearchInput.addEventListener('input', (e) => {
      currentSpellbookSearch = e.target.value.toLowerCase().trim();
      renderDynamicSpellbook();
    });
  }

  // Category filter chips
  const categoryChips = document.querySelectorAll('#spellbook-category-chips .sbc-filter-chip');
  if (categoryChips) {
    categoryChips.forEach(chip => {
      chip.addEventListener('click', () => {
        categoryChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        currentSpellbookCategory = chip.getAttribute('data-cat') || 'all';
        renderDynamicSpellbook();
      });
    });
  }

  // Mana filter chips
  const manaChips = document.querySelectorAll('#spellbook-mana-chips .sbc-filter-chip');
  if (manaChips) {
    manaChips.forEach(chip => {
      chip.addEventListener('click', () => {
        manaChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        currentSpellbookMana = chip.getAttribute('data-mana') || 'all';
        renderDynamicSpellbook();
      });
    });
  }

  // Rarity filter chips
  const rarityChips = document.querySelectorAll('#spellbook-rarity-chips .sbc-filter-chip');
  if (rarityChips) {
    rarityChips.forEach(chip => {
      chip.addEventListener('click', () => {
        rarityChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        currentSpellbookRarity = chip.getAttribute('data-rarity') || 'all';
        renderDynamicSpellbook();
      });
    });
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

  // Global document click to close HUD menu
  document.addEventListener('click', (e) => {
    if (gameMenuDropdown && !gameMenuDropdown.classList.contains('hidden')) {
      if (!e.target.closest('.hud-menu-wrapper')) {
        toggleGameMenu(true);
      }
    }
  });

  // Global Escape & Hotkey handler
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modalCardInspector && !modalCardInspector.classList.contains('hidden')) {
        closeCardInspector();
        return;
      }
      closeEffectDetailsModal();
      closeCardsInventory();
      closeRulesModal();
      closeDeckBuilderModal();
      if (modalLogs) modalLogs.classList.add('hidden');
      toggleGameMenu(true);
      if (pendingCard) cancelTargeting();
    }
    // Hotkey C or I to toggle cards inventory
    if ((e.key === 'c' || e.key === 'C' || e.key === 'i' || e.key === 'I') && mode && screenGame && !screenGame.classList.contains('hidden') && !e.target.matches('input, textarea')) {
      toggleCardsInventory();
    }

    // Arrow Left / Right to flip pages in Deck Builder
    if (screenDeckBuilder && !screenDeckBuilder.classList.contains('hidden') && !e.target.matches('input, textarea')) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        turnDeckBuilderPage(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        turnDeckBuilderPage(1);
      }
    }
  });

  btnRematch.addEventListener('click', async () => {
    if (mode === 'online') {
      network.sendRematchOffer();
      showToast('Предложение реванша отправлено...');
    } else {
      if (window.monetization && gameEnded) {
        await window.monetization.maybeShowPostMatchInterstitial();
      }
      const newColor = myColor === 'w' ? 'b' : 'w';
      startNewGame({ time: timeInitial, myColor: newColor });
    }
  });

  if (btnReturnLobby) {
    btnReturnLobby.addEventListener('click', async () => {
      const wasOver = gameEnded;
      if (modalGameOver) modalGameOver.classList.add('hidden');
      stopTimer();
      try { network.cleanup(); } catch(e){}
      if (window.monetization && wasOver) {
        await window.monetization.maybeShowPostMatchInterstitial();
      }
      switchScreen(screenLobby);
      showToast('🏠 Вы вернулись в главное меню');
    });
  }

  // --- Chat & Reactions ---
  function appendChatMessage(sender, text) {
    const msg = document.createElement('div');
    msg.className = `chat-msg ${sender === 'Вы' ? 'self' : 'other'}`;
    msg.innerHTML = `<strong>${sender}:</strong> <span>${text}</span>`;
    chatMessagesEl.appendChild(msg);
    chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
  }

  function sendChatMessage(text) {
    if (!text.trim()) return;
    appendChatMessage('Вы', text);
    if (mode === 'online') {
      network.sendChat(text, 'Соперник');
    }
    chatInput.value = '';
  }

  btnSendChat.addEventListener('click', () => sendChatMessage(chatInput.value));
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendChatMessage(chatInput.value);
  });

  emojiBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const emoji = btn.dataset.emoji || btn.textContent;
      sendChatMessage(emoji);
    });
  });

  // Auto-join from URL hash (e.g. #ABC123 or ?room=ABC123)
  const hash = window.location.hash ? window.location.hash.substring(1).trim().toUpperCase() : '';
  const searchStr = window.location.search || (window.location.href.includes('?') ? window.location.href.substring(window.location.href.indexOf('?')) : '');
  const urlParams = new URLSearchParams(searchStr);
  const roomParam = urlParams.get('room') ? urlParams.get('room').trim().toUpperCase() : '';
  const initialRoom = (hash && !hash.startsWith('TEST_')) ? hash : roomParam;

  // Initialize Lobby Deck Banner
  updateLobbyDeckBanner();

  // Dismiss decree tooltips on click outside
  document.addEventListener('click', () => {
    document.querySelectorAll('.decree-badge.active-tooltip').forEach(b => b.classList.remove('active-tooltip'));
  });

  if (initialRoom && initialRoom.length >= 4) {
    inputJoinCode.value = initialRoom;
    joinOnlineRoom(initialRoom);
  }

  if (urlParams.get('test_bot')) {
    setTimeout(() => {
      btnPlayBot.click();
      if (deckManager) {
        deckManager.drawCard();
        deckManager.drawCard();
        deckManager.drawCard();
        renderCardsHand();
      }
    }, 150);
  } else if (urlParams.get('test_inv')) {
    btnPlayBot.click();
    if (deckManager) {
      deckManager.drawCard();
      deckManager.drawCard();
      deckManager.drawCard();
      renderCardsHand();
    }
    openCardsInventory();
  } else if (urlParams.get('test_menu')) {
    setTimeout(() => {
      btnPlayBot.click();
      setTimeout(() => {
        toggleGameMenu();
      }, 300);
    }, 150);
  } else if (urlParams.get('test_effects')) {
    setTimeout(() => {
      btnPlayBot.click();
      if (deckManager) {
        const curseCard = CARDS_DATABASE.find(c => c.id === 'curse_knight');
        if (curseCard) deckManager.addDecree(curseCard, 'b'); // enemy curse on white
        deckManager.freezePiece('f3', 'w', 1);
        deckManager.forbiddenSquares['d5'] = { turns: 2, byPlayer: 'b' };
        renderActiveDecrees();
        if (boardUI) boardUI.render();
      }
    }, 200);
  } else if (urlParams.get('test_effect_modal')) {
    setTimeout(() => {
      btnPlayBot.click();
      if (deckManager) {
        const curseCard = CARDS_DATABASE.find(c => c.id === 'curse_knight');
        if (curseCard) deckManager.addDecree(curseCard, 'b'); // enemy curse on white
        deckManager.freezePiece('f3', 'w', 1);
        deckManager.forbiddenSquares['d5'] = { turns: 2, byPlayer: 'b' };
        renderActiveDecrees();
        if (boardUI) boardUI.render();
        setTimeout(() => {
          const allEff = getAllActiveEffects();
          if (allEff.length > 0) openEffectDetailsModal(allEff[0], allEff);
        }, 300);
      }
    }, 150);
  } else if (urlParams.get('test_classic_black')) {
    setTimeout(() => {
      gameVariantSelect.value = 'classic';
      selectColor.value = 'b';
      btnPlayBot.click();
    }, 150);
  } else if (urlParams.get('test_rules')) {
    setTimeout(() => {
      openRulesModal('cards-guide');
    }, 150);
  } else if (urlParams.get('test_spellbook')) {
    setTimeout(() => {
      openRulesModal('spellbook');
    }, 150);
  } else if (urlParams.get('test_showcase')) {
    setTimeout(() => {
      btnPlayBot.click();
      const curseCard = CARDS_DATABASE.find(c => c.id === 'curse_knight');
      if (curseCard) {
        showCardPlayCinematic(curseCard, false);
      }
    }, 200);
  } else if (urlParams.get('test_deckbuilder')) {
    openDeckBuilderModal();
  } else if (urlParams.get('test_card_inspector')) {
    openDeckBuilderModal();
    openCardInspector('divine_shield');
  } else if (urlParams.get('test_deckbuilder_roster')) {
    openDeckBuilderModal();
    const btnMobRoster = document.getElementById('btn-mob-roster');
    if (btnMobRoster) btnMobRoster.click();
  } else if (urlParams.get('test_deck_dropdown')) {
    openDeckBuilderModal();
    const btnDeckSelect = document.getElementById('btn-hs-deck-select');
    if (btnDeckSelect) btnDeckSelect.click();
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
    if (vipPrice && window.MONETIZATION_CONFIG) {
      vipPrice.textContent = window.MONETIZATION_CONFIG.billing.vipPriceLabel;
    }
    if (btnBuyVip) {
      if (mon.isAdFree()) {
        btnBuyVip.textContent = '✅ VIP Активен';
        btnBuyVip.disabled = true;
      } else {
        btnBuyVip.textContent = '👑 Купить VIP';
        btnBuyVip.disabled = false;
      }
    }
    renderShopGrid('shop-pieces-grid', 'pieces');
    renderShopGrid('shop-boards-grid', 'board');
  }

  function openShopModal() {
    if (!modalShop) return;
    toggleGameMenu(true);
    renderShopModal();
    modalShop.classList.remove('hidden');
  }

  const btnOpenShop = document.getElementById('btn-open-shop');
  const btnCloseShop = document.getElementById('btn-close-shop');
  const menuItemShop = document.getElementById('menu-item-shop');
  const btnBannerRemoveAds = document.getElementById('btn-banner-remove-ads');
  const btnWatchAdCoins = document.getElementById('btn-watch-ad-coins');
  const btnShopWatchAdCoins = document.getElementById('btn-shop-watch-ad-coins');
  const btnBuyVip = document.getElementById('btn-buy-vip');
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
        if (boardUI) boardUI.render();
        renderShopModal();
        showToast('✨ Оформление применено!');
      } else if (action === 'buy') {
        const res = window.monetization.buySkinWithCoins(skinId);
        if (!res.ok) {
          showToast(res.error);
        } else {
          applyMonetizationBoardAndPieces();
          if (boardUI) boardUI.render();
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
        if (boardUI) boardUI.render();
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
      const res = await window.monetization.purchaseRemoveAds();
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
          if (boardUI) boardUI.render();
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

  if (btnDoubleRewardAd) {
    btnDoubleRewardAd.addEventListener('click', async () => {
      if (!window.monetization || doubleRewardClaimed || !lastMatchReward) return;
      const adRes = await window.monetization.showRewardedAd(`Удвоить награду (+${lastMatchReward} монет)`);
      if (!adRes.rewarded) {
        showToast('Досмотрите рекламу до конца, чтобы удвоить монеты');
        return;
      }
      doubleRewardClaimed = true;
      window.monetization.addCoins(lastMatchReward, 'double_match_reward');
      refreshMonetizationUI();
      btnDoubleRewardAd.disabled = true;
      btnDoubleRewardAd.textContent = '✅ Награда удвоена!';
      const rewardLineEl = document.getElementById('gameover-coins-earned');
      if (rewardLineEl) rewardLineEl.textContent = `🪙 Награда за партию: +${lastMatchReward * 2} монет (x2!)`;
      showToast(`🪙 Начислено дополнительно +${lastMatchReward} монет!`);
    });
  }

  if (btnBotMulligan) {
    btnBotMulligan.addEventListener('click', async () => {
      if (mode !== 'bot' || gameVariant !== 'cards' || botMulliganUsed || gameEnded || !window.monetization) return;
      const count = deckManager.hand.length;
      if (!count) return;
      const adRes = await window.monetization.showRewardedAd('Пересдать карты в руке (против ИИ)');
      if (!adRes.rewarded) {
        showToast('Пересдача отменена');
        return;
      }
      botMulliganUsed = true;
      deckManager.deck.push(...deckManager.hand.map(c => c.id));
      deckManager.hand = [];
      for (let i = deckManager.deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deckManager.deck[i], deckManager.deck[j]] = [deckManager.deck[j], deckManager.deck[i]];
      }
      for (let i = 0; i < count; i++) deckManager.drawCard();
      renderCardsHand();
      showToast('🎲 Карты в руке пересданы!');
    });
  }

  setupWebAdSimulator();
  if (window.monetization) {
    window.monetization.onChange(() => refreshMonetizationUI());
    window.monetization.init();
    window.monetization.showLobbyBanner();
    refreshMonetizationUI();
  }

  // Register Android / PWA Service Worker (works over HTTPS or localhost)
  if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
});
