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


  // Hearthstone Turn Timer & End Turn Dock (Right side of chessboard)
  const turnTimerDock = document.getElementById('turn-timer-dock');
  const btnEndTurn = document.getElementById('btn-end-turn');
  const endTurnTitle = document.getElementById('end-turn-title');
  const endTurnTimerVal = document.getElementById('end-turn-timer-val');
  const endTurnProgressFill = document.getElementById('end-turn-progress-fill');

  let turnTimerDuration = 60;
  let turnTimerRemaining = 60;
  let turnTimerInterval = null;

  // Connect match state, game rules and interface.
  const match = {
    game: new Chess(),
    network: new ChessNetwork(),
    deckManager: new CardDeckManager(),
    botDeckManager: null,
    boardUI: null,
    gameEnded: false,
    mode: 'online',
    gameVariant: 'cards',
    myColor: 'w',
    opponentColor: 'b',
    opponentName: 'Соперник',
    myName: 'Вы',
    totalMovesCount: 0,
    pendingCard: null,
    hasMovedThisTurn: false,
    currentTurnPlayer: 'w',
    manaWhite: { current: 1, max: 1, turnCount: 1 },
    manaBlack: { current: 1, max: 1, turnCount: 1 },
    timeInitial: 600,
    timerWhite: 600,
    timerBlack: 600
  };
  const { showAppConfirm, showAppPrompt, showToast } = createDialogs();
  const { applyMonetizationBoardAndPieces, refreshMonetizationUI, setupWebAdSimulator, btnDoubleRewardAd, btnBotMulligan } = createShop({ match, toggleGameMenu, showToast, showAppConfirm });
  const deckBuilder = createDeckBuilder({ gameVariantSelect, screenGame, showToast, screenLobby, switchScreen, showAppConfirm, refreshMonetizationUI, showAppPrompt });
  const { btnOpenDeckBuilderHeader, screenDeckBuilder, modalCardInspector, updateLobbyDeckBanner, openDeckBuilderModal, closeDeckBuilderModal, turnDeckBuilderPage, openCardInspector, closeCardInspector } = deckBuilder;
  const { openRulesModal, closeRulesModal } = createRules({ toggleGameMenu });
  const { showCardPlayCinematic, findPieceSquares, playCardBoardAnimation } = createEffectsAnimation({ match });
  const { chatMessagesEl, receiveChatMessage } = createChat({ match });
  const { btnOpenLogs, modalLogs } = createLogs({ match, showToast });
  const { cardHistorySidebar, cardPlayHistory, recordCardHistory, renderCardHistory, hideCardHistoryTooltip } = createCardHistory({ match });
  const { startTimer, stopTimer, updateTimerDisplay, handleTimeout } = createMatchClock({
    match,
    timerBottomEl,
    timerTopEl,
    endGame
  });
  const { getAllActiveEffects, openEffectDetailsModal, closeEffectDetailsModal, renderActiveDecrees } = createActiveEffects({ match, activeDecreesList });
  const {
    isColorKingInCheck, applyVoidTeleport, applyShadowSwap, applyCardEffect, vaporizeDoomsdayPawn, checkDecreePenalties
  } = createCardEffects({
    match,
    showToast,
    showCardPlayCinematic,
    updateManaDisplay,
    recordCardHistory,
    renderCardsHand,
    playCardBoardAnimation,
    triggerCardDraw,
    renderActiveDecrees,
    findPieceSquares,
    updateTimerDisplay
  });
  const { botAttemptCardPlay } = createCardBot({ match, applyCardEffect, applyShadowSwap });

  const bot = new ChessBot();

  if (match.game && typeof match.game.set_freeze_fn === 'function') {
    match.game.set_freeze_fn((sq) => (match.gameVariant === 'cards' && match.deckManager) ? match.deckManager.isPieceFrozen(sq) : false);
  }

  let botDifficulty = 'medium';

  let targetingStep = 1;
  let shadowSwapKnight = null;
  let voidTeleportPiece = null;

  function initBoard() {
    match.boardUI = new ChessBoardUI(boardContainer, {
      orientation: match.myColor,
      interactive: true,
      deckManager: match.gameVariant === 'cards' ? match.deckManager : null,
      playerColor: (match.mode === 'online' || match.mode === 'bot') ? match.myColor : null,
      onMove: handleLocalMove,
      onSquareTargeted: handleSquareTargeted,
      hasMovedThisTurn: () => match.hasMovedThisTurn && match.gameVariant === 'cards',
      getActiveTurnColor: () => (match.gameVariant === 'cards') ? match.currentTurnPlayer : (match.game ? match.game.turn() : 'w')
    });
    match.boardUI.setGame(match.game);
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
    if (match.gameVariant !== 'cards') return null;
    const drawn = match.deckManager.drawCard();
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
    if (match.gameVariant !== 'cards') return;
    const playerTurns = Math.floor(match.totalMovesCount / 2) + 1;
    const newMax = calculateMaxMana(playerTurns);

    if (nextColor === 'w') {
      const oldMax = match.manaWhite.max;
      match.manaWhite.turnCount = playerTurns;
      match.manaWhite.max = newMax;
      match.manaWhite.current = newMax;
      if (match.myColor === 'w' && match.deckManager) {
        match.deckManager.currentMana = newMax;
        match.deckManager.maxMana = newMax;
        match.deckManager.playerTurnCount = playerTurns;
      }
      if (match.opponentColor === 'w' && match.botDeckManager) {
        match.botDeckManager.currentMana = newMax;
        match.botDeckManager.maxMana = newMax;
        match.botDeckManager.playerTurnCount = playerTurns;
      }
      if (newMax > oldMax && (match.myColor === 'w' || match.mode === 'pass')) {
        showToast(`💎 Мана возросла до ${newMax} из 10!`, 3000);
      }
    } else {
      const oldMax = match.manaBlack.max;
      match.manaBlack.turnCount = playerTurns;
      match.manaBlack.max = newMax;
      match.manaBlack.current = newMax;
      if (match.myColor === 'b' && match.deckManager) {
        match.deckManager.currentMana = newMax;
        match.deckManager.maxMana = newMax;
        match.deckManager.playerTurnCount = playerTurns;
      }
      if (match.opponentColor === 'b' && match.botDeckManager) {
        match.botDeckManager.currentMana = newMax;
        match.botDeckManager.maxMana = newMax;
        match.botDeckManager.playerTurnCount = playerTurns;
      }
      if (newMax > oldMax && (match.myColor === 'b' || match.mode === 'pass')) {
        showToast(`💎 Мана возросла до ${newMax} из 10!`, 3000);
      }
    }

    updateManaDisplay();
    renderCardsHand();
  }

  function updateManaDisplay() {
    if (match.gameVariant !== 'cards') {
      if (playerManaTray) playerManaTray.classList.add('hidden');
      if (opponentManaTray) opponentManaTray.classList.add('hidden');
      if (hudManaBadge) hudManaBadge.classList.add('hidden');
      return;
    }

    if (playerManaTray) playerManaTray.classList.remove('hidden');
    if (opponentManaTray) opponentManaTray.classList.remove('hidden');
    if (hudManaBadge) hudManaBadge.classList.remove('hidden');

    const currentActiveColor = (match.gameVariant === 'cards') ? match.currentTurnPlayer : ((match.mode === 'bot' || match.mode === 'online') ? match.myColor : (match.game ? match.game.turn() : 'w'));
    const myMana = (match.mode === 'bot' || match.mode === 'online')
      ? (match.myColor === 'w' ? match.manaWhite : match.manaBlack)
      : (currentActiveColor === 'w' ? match.manaWhite : match.manaBlack);

    const oppMana = (match.mode === 'bot' || match.mode === 'online')
      ? (match.opponentColor === 'w' ? match.manaWhite : match.manaBlack)
      : (currentActiveColor === 'w' ? match.manaBlack : match.manaWhite);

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

  // --- Hearthstone Turn Timer & End Turn Engine ---
  function startTurnTimer(activeTurnColor) {
    stopTurnTimer();
    if (match.gameVariant !== 'cards') {
      if (turnTimerDock) turnTimerDock.classList.add('hidden');
      return;
    }
    if (turnTimerDock) turnTimerDock.classList.remove('hidden');

    turnTimerDuration = 60;
    turnTimerRemaining = 60;
    match.hasMovedThisTurn = false;

    updateTurnTimerUI(activeTurnColor);

    turnTimerInterval = setInterval(() => {
      if (match.game.game_over()) {
        stopTurnTimer();
        return;
      }

      turnTimerRemaining = Math.max(0, turnTimerRemaining - 1);
      const activeColor = (match.gameVariant === 'cards') ? match.currentTurnPlayer : match.game.turn();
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
    if (!match.game) return [];
    const raw = match.game.moves({ verbose: true });
    if (!match.boardUI || typeof match.boardUI._filterMovesByDecrees !== 'function') return raw;
    const bySquare = {};
    raw.forEach(m => {
      if (!bySquare[m.from]) bySquare[m.from] = [];
      bySquare[m.from].push(m);
    });
    const playable = [];
    Object.keys(bySquare).forEach(from => {
      playable.push(...match.boardUI._filterMovesByDecrees(bySquare[from], from));
    });
    return playable;
  }

  function updateTurnTimerUI(activeTurnColor) {
    if (!btnEndTurn || !endTurnTitle || !endTurnTimerVal) return;
    const activeColor = (match.gameVariant === 'cards') ? match.currentTurnPlayer : (activeTurnColor || (match.game ? match.game.turn() : 'w'));
    const isMyTurn = (match.mode === 'pass') ? true : (activeColor === match.myColor);

    endTurnTimerVal.textContent = `${turnTimerRemaining}с`;
    if (endTurnProgressFill) {
      const pct = Math.max(0, Math.min(100, (turnTimerRemaining / turnTimerDuration) * 100));
      endTurnProgressFill.style.width = `${pct}%`;
    }

    btnEndTurn.classList.toggle('warning', turnTimerRemaining <= 15);

    if (isMyTurn) {
      const mustMoveFirst = !match.hasMovedThisTurn && getPlayableMovesForTurn().length > 0;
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
    if (match.gameVariant !== 'cards') return;
    if (match.game.game_over()) return;

    const currentTurn = (match.gameVariant === 'cards') ? match.currentTurnPlayer : match.game.turn();
    const isMyTurn = (match.mode === 'pass') ? true : (currentTurn === match.myColor);
    if (!isMyTurn) return;

    // Check if the ACTIVE player's OWN king is currently in check (not the opponent they just checked!)
    if (isColorKingInCheck(currentTurn)) {
      showToast('⚠️ Король под шахом! Сделайте ход для защиты короля!', 3500);
      if (window.sounds) window.sounds.play('illegal');
      return;
    }

    // Cannot skip turn without making a chess piece move first (unless genuinely zero playable moves exist)
    if (!match.hasMovedThisTurn && getPlayableMovesForTurn().length > 0) {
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
    if (match.gameVariant !== 'cards') return;
    if (match.game.game_over()) return;

    const currentTurn = (match.gameVariant === 'cards') ? match.currentTurnPlayer : match.game.turn();
    const isMyTurn = (match.mode === 'pass') ? true : (currentTurn === match.myColor);

    if (isMyTurn) {
      if (isColorKingInCheck(currentTurn)) {
        showToast('⏱️ Время на ход истекло под шахом!');
        handleTimeout(currentTurn);
        return;
      }
      if (!match.hasMovedThisTurn) {
        const playable = getPlayableMovesForTurn();
        if (playable.length > 0) {
          const chosen = playable[Math.floor(Math.random() * playable.length)];
          const res = match.game.move(chosen);
          if (res) {
            if (match.boardUI) {
              match.boardUI.lastMove = { from: res.from, to: res.to };
              match.boardUI.render();
            }
            handleLocalMove(res);
            showToast('⏱️ Время на ход вышло — сделан случайный ход фигурой.');
            if (!match.game.game_over()) finishPlayerTurn(true);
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

    const justMovedColor = (match.gameVariant === 'cards') ? match.currentTurnPlayer : match.game.turn();
    const nextColor = justMovedColor === 'w' ? 'b' : 'w';

    // If player didn't make a chess piece move, check pending Doomsday & pass the turn in FEN
    if (!match.hasMovedThisTurn) {
      if (match.gameVariant === 'cards' && match.deckManager) {
        const oppDoom = match.deckManager.activeDecrees.find(d => d.id === 'doomsday' && d.owner !== justMovedColor && d.duration <= 1);
        if (oppDoom) {
          vaporizeDoomsdayPawn(justMovedColor);
        }
      }
      const parts = match.game.fen().split(' ');
      parts[1] = nextColor;
      parts[3] = '-';
      match.game.load(parts.join(' '));
      match.totalMovesCount++;
    }

    if (match.deckManager) {
      match.deckManager.tickTurn(justMovedColor, match.totalMovesCount, match.game);
    }

    match.hasMovedThisTurn = false;
    match.currentTurnPlayer = nextColor;

    // Hearthstone-style Turn Mana Progression for next player
    advanceTurnMana(nextColor);

    // Draw card every 3 full turns (every 6 half-moves)
    if (match.totalMovesCount % 6 === 0) {
      triggerCardDraw();
      if (match.botDeckManager) match.botDeckManager.drawCard();
    }

    renderCardsHand();
    renderActiveDecrees();
    updateTimerDisplay();
    updateCapturedPieces();
    if (match.boardUI) {
      match.boardUI.selectedSquare = null;
      match.boardUI.legalMoves = [];
      match.boardUI.render();
    }

    if (match.mode === 'online') {
      match.network.sendEndTurn(justMovedColor, match.game.fen());
    }

    // Check game over
    if (match.game.game_over()) {
      checkGameOver();
      return;
    }

    // Start timer for next player / bot
    startTurnTimer(nextColor);

    // Trigger Bot turn
    if (match.mode === 'bot' && nextColor === match.opponentColor) {
      executeBotTurnSequence();
    }
  }

  function executeBotTurnSequence() {
    setTimeout(() => {
      if (match.game.game_over()) {
        checkGameOver();
        return;
      }

      if (match.gameVariant === 'cards') {
        botAttemptCardPlay();
      }

      const botMove = bot.getBestMove(match.game, botDifficulty, match.gameVariant === 'cards' ? match.deckManager : null);
      if (botMove) {
        const res = match.game.move(botMove);
        if (res) {
          match.totalMovesCount++;
          match.boardUI.lastMove = { from: res.from, to: res.to };
          match.boardUI.render();

          // Clean up captured square effects (deadlyPoisons cleaned inside checkDecreePenalties)
          if (match.deckManager) {
            if (match.deckManager.frozenPieces && match.deckManager.frozenPieces[res.to]) delete match.deckManager.frozenPieces[res.to];
            if (match.deckManager.divineShields && match.deckManager.divineShields[res.to]) delete match.deckManager.divineShields[res.to];
            if (match.deckManager.ironGuards && match.deckManager.ironGuards[res.to]) delete match.deckManager.ironGuards[res.to];
            if (match.deckManager.polymorphedPieces && match.deckManager.polymorphedPieces[res.to]) delete match.deckManager.polymorphedPieces[res.to];
            if (match.deckManager.frostmournePieces && match.deckManager.frostmournePieces[res.to]) delete match.deckManager.frostmournePieces[res.to];
          }

          updateGameUI(res);
          checkDecreePenalties(res, match.opponentColor, match.totalMovesCount);

          if (match.deckManager && typeof match.deckManager.movePieceBuffs === 'function') {
            const pAfter = match.game.get(res.to);
            if (pAfter && pAfter.color === match.opponentColor) {
              match.deckManager.movePieceBuffs(res.from, res.to);
            }
          }
          if (match.boardUI) match.boardUI.render();

          if (res.captured) {
            window.sounds.play('capture');
          } else if (res.flags.includes('k') || res.flags.includes('q')) {
            window.sounds.play('castle');
          } else {
            window.sounds.play('move');
          }

          if (match.game.in_check()) {
            window.sounds.play('check');
          }
        }
      } else {
        if (!match.game.game_over()) {
          const parts = match.game.fen().split(' ');
          parts[1] = match.myColor;
          parts[3] = '-';
          match.game.load(parts.join(' '));
          match.totalMovesCount++;
        }
      }

      setTimeout(() => {
        finishBotTurn();
      }, 600);
    }, 600);
  }

  function finishBotTurn() {
    if (match.game.game_over()) {
      checkGameOver();
      return;
    }

    if (match.deckManager) {
      match.deckManager.tickTurn(match.opponentColor, match.totalMovesCount, match.game);
    }

    match.currentTurnPlayer = match.myColor;
    advanceTurnMana(match.myColor);

    if (match.totalMovesCount % 6 === 0) {
      triggerCardDraw();
      if (match.botDeckManager) match.botDeckManager.drawCard();
    }

    match.hasMovedThisTurn = false;
    startTurnTimer(match.myColor);

    renderCardsHand();
    renderActiveDecrees();
    updateTimerDisplay();
    updateCapturedPieces();
    if (match.boardUI) {
      match.boardUI.selectedSquare = null;
      match.boardUI.legalMoves = [];
      match.boardUI.render();
    }

    if (match.game.game_over()) {
      checkGameOver();
    }
  }

  if (btnEndTurn) {
    btnEndTurn.addEventListener('click', handleEndTurnClick);
  }

  function renderCardsHand() {
    applyMonetizationBoardAndPieces();
    const btnBotMulligan = document.getElementById('btn-bot-mulligan');
    if (match.gameVariant !== 'cards') {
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

    const handLen = match.deckManager.hand.length;
    if (btnBotMulligan) {
      btnBotMulligan.classList.toggle('hidden', !(match.mode === 'bot' && !botMulliganUsed && !match.gameEnded && handLen > 0));
    }
    const movesTillNext = 3 - (Math.floor(match.totalMovesCount / 2) % 3);
    const turnsVal = movesTillNext === 0 ? 3 : movesTillNext;

    const activeColor = (match.gameVariant === 'cards') ? match.currentTurnPlayer : ((match.mode === 'online' || match.mode === 'bot') ? match.myColor : (match.game ? match.game.turn() : 'w'));
    const isMyTurn = (match.mode === 'pass') ? true : (activeColor === match.myColor);
    const activeMana = activeColor === 'w' ? match.manaWhite : match.manaBlack;

    if (hudCardsBadge) hudCardsBadge.textContent = `${handLen}/4`;
    if (invCardsCount) invCardsCount.textContent = handLen;
    if (invTurnsUntil) invTurnsUntil.textContent = turnsVal;
    if (btnOpenCardsInv) {
      btnOpenCardsInv.classList.toggle('has-playable-cards', handLen > 0 && isMyTurn && match.deckManager.hand.some(c => (c.manaCost || 1) <= activeMana.current));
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

    match.deckManager.hand.forEach(card => {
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

  // Expose to window for board clicks on frozen pieces / traps
  window.chessApp = {
    getAllActiveEffects,
    openEffectDetailsModal,
    closeEffectDetailsModal,
    get deckManager() { return match.deckManager; },
    get botDeckManager() { return match.botDeckManager; },
    get game() { return match.game; },
    get boardUI() { return match.boardUI; },
    get timerWhite() { return match.timerWhite; },
    get timerBlack() { return match.timerBlack; },
    get totalMovesCount() { return match.totalMovesCount; },
    get hasMovedThisTurn() { return match.hasMovedThisTurn; },
    get currentTurnPlayer() { return match.currentTurnPlayer; },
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
    if (match.game.game_over()) return;
    // Check if it's player's turn (in online/bot mode)
    const activeColor = (match.gameVariant === 'cards') ? match.currentTurnPlayer : ((match.mode === 'online' || match.mode === 'bot') ? match.myColor : (match.game ? match.game.turn() : 'w'));
    if ((match.mode === 'online' || match.mode === 'bot') && activeColor !== match.myColor) {
      showToast('Карты можно разыгрывать только в свой ход!');
      return;
    }

    // Hearthstone Mana Check
    const activeMana = activeColor === 'w' ? match.manaWhite : match.manaBlack;
    const cost = card.manaCost || 1;
    if (activeMana.current < cost) {
      if (window.sounds) window.sounds.play('illegal');
      showToast(`💎 Недостаточно маны! Нужно ${cost}, у вас ${activeMana.current}`);
      return;
    }

    // Special multi-step handling for Shadow Swap
    if (card.id === 'shadow_swap') {
      const bState = match.game.board();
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

      match.pendingCard = card;
      targetingStep = 1;
      shadowSwapKnight = null;
      targetingBanner.classList.remove('hidden');
      document.getElementById('targeting-instructions').innerHTML = 'Шаг 1 из 2: <strong>Выберите вашего Коня 🐎</strong> (подсвечен золотым)';
      match.boardUI.setTargetingMode('my_knight');
      showToast('Шаг 1: Кликните по вашему Коню на доске');
      return;
    }

    // Special multi-step handling for Void Teleport
    if (card.id === 'void_teleport') {
      const bState = match.game.board();
      let hasMyPiece = false;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = bState[r][c];
          if (p && p.color === activeColor && p.type !== 'k') hasMyPiece = true;
        }
      }
      if (!hasMyPiece || (match.boardUI && !match.boardUI.hasValidTargets('teleport_dest'))) {
        showToast('На доске нет подходящих фигур или свободных клеток для телепортации!');
        return;
      }

      match.pendingCard = card;
      targetingStep = 1;
      voidTeleportPiece = null;
      targetingBanner.classList.remove('hidden');
      document.getElementById('targeting-instructions').innerHTML = 'Шаг 1 из 2: <strong>Выберите вашу фигуру</strong> (кроме короля)';
      match.boardUI.setTargetingMode('my_piece');
      showToast('Шаг 1: Кликните по фигуре, которую хотите переместить');
      return;
    }

    if (card.requiresTarget) {
      if (match.boardUI && !match.boardUI.hasValidTargets(card.requiresTarget)) {
        if (window.sounds) window.sounds.play('illegal');
        showToast(`⚠️ На доске нет подходящих целей для карты «${card.name}»!`);
        return;
      }
      match.pendingCard = card;
      targetingBanner.classList.remove('hidden');
      document.getElementById('targeting-instructions').innerHTML = card.targetHint || `Выберите цель на доске для «${card.name}»`;
      match.boardUI.setTargetingMode(card.requiresTarget);
      showToast(card.targetHint || `Выберите цель на доске для «${card.name}»`);
    } else {
      applyCardEffect(card, null, false);
    }
  }

  function cancelTargeting() {
    match.pendingCard = null;
    targetingStep = 1;
    shadowSwapKnight = null;
    voidTeleportPiece = null;
    targetingBanner.classList.add('hidden');
    if (match.boardUI) match.boardUI.setTargetingMode(null);
  }

  btnCancelTarget.addEventListener('click', cancelTargeting);

  function handleSquareTargeted(square) {
    if (!match.pendingCard) return;

    if (match.pendingCard.id === 'shadow_swap') {
      if (targetingStep === 1) {
        shadowSwapKnight = square;
        targetingStep = 2;
        match.boardUI.setTargetingMode('my_pawn', shadowSwapKnight);
        document.getElementById('targeting-instructions').innerHTML = `Шаг 2 из 2: <strong>Выберите вашу Пешку ♟️</strong> для обмена с конём (${square})`;
        showToast(`Конь (${square}) выбран! Теперь кликните по вашей пешке`);
        return;
      } else if (targetingStep === 2) {
        const swapPawn = square;
        const swapKnight = shadowSwapKnight;
        const card = match.pendingCard;
        cancelTargeting();
        applyShadowSwap(swapKnight, swapPawn, false, card);
        return;
      }
    }

    if (match.pendingCard.id === 'void_teleport') {
      if (targetingStep === 1) {
        voidTeleportPiece = square;
        targetingStep = 2;
        match.boardUI.setTargetingMode('teleport_dest', voidTeleportPiece);
        document.getElementById('targeting-instructions').innerHTML = `Шаг 2 из 2: <strong>Выберите свободную клетку</strong> на вашей половине доски`;
        showToast(`Фигура (${square.toUpperCase()}) выбрана! Теперь кликните по свободной клетке`);
        return;
      } else if (targetingStep === 2) {
        const toSquare = square;
        const fromSquare = voidTeleportPiece;
        const card = match.pendingCard;
        cancelTargeting();
        applyVoidTeleport(fromSquare, toSquare, false, card);
        return;
      }
    }

    const card = match.pendingCard;
    cancelTargeting();
    applyCardEffect(card, square, false);
  }

  function handleLocalMove(moveResult) {
    const movedColor = moveResult.color;
    match.totalMovesCount++;
    if (window.logger) {
      window.logger.move(movedColor, moveResult, match.game.fen(), false);
    }
    updateGameUI(moveResult);

    // State Pattern Turn Transition: MOVED ("Походил")
    if (match.deckManager && match.deckManager.turnState) {
      match.deckManager.turnState.onMoveExecuted(movedColor, match.totalMovesCount);
    }

    // Check decree penalties on moved player
    checkDecreePenalties(moveResult, movedColor, match.totalMovesCount);

    // Migrate surviving piece buffs (shield, poison, polymorph, frostmourne) from old square to destination
    if (match.gameVariant === 'cards' && match.deckManager && typeof match.deckManager.movePieceBuffs === 'function') {
      const pieceAfter = match.game.get(moveResult.to);
      if (pieceAfter && pieceAfter.color === movedColor) {
        match.deckManager.movePieceBuffs(moveResult.from, moveResult.to);
      }
      if (match.boardUI) match.boardUI.render();
    }

    // Play move or capture sound
    if (moveResult.captured) {
      window.sounds.play('capture');
    } else if (moveResult.flags.includes('k') || moveResult.flags.includes('q')) {
      window.sounds.play('castle');
    } else {
      window.sounds.play('move');
    }

    if (match.game.in_check()) {
      window.sounds.play('check');
    }

    // Network transmission
    if (match.mode === 'online') {
      match.network.sendMove(moveResult.from, moveResult.to, moveResult.promotion, match.timerWhite, match.timerBlack, match.game.fen(), match.totalMovesCount);
    }

    // Check game over
    if (match.game.game_over()) {
      checkGameOver();
      return;
    }

    if (match.gameVariant === 'cards') {
      // Hearthstone turn flow: record that piece moved this turn.
      // Player can now play more cards or click "Завершить ход" (or wait for 60s timer).
      match.hasMovedThisTurn = true;
      updateTurnTimerUI(match.currentTurnPlayer);
      updateTimerDisplay();
      renderCardsHand();
      renderActiveDecrees();
      return;
    }

    // Classic Mode: instant progression
    match.deckManager.tickTurn(movedColor, match.totalMovesCount, match.game);
    advanceTurnMana(match.game.turn());
    renderCardsHand();
    renderActiveDecrees();

    // Bot move trigger in classic mode
    if (match.mode === 'bot' && match.game.turn() === match.opponentColor) {
      setTimeout(() => {
        const botMove = bot.getBestMove(match.game, botDifficulty, null);
        if (botMove) {
          const res = match.game.move(botMove);
          match.boardUI.lastMove = { from: res.from, to: res.to };
          match.boardUI.render();
          handleLocalMove(res);
        } else {
          checkGameOver();
        }
      }, 550);
    }
  }

  function handleRemoteMove(data) {
    match.totalMovesCount++;
    if (window.logger) {
      window.logger.move(match.opponentColor, { from: data.from, to: data.to, promotion: data.promotion }, data.fen, true);
    }
    let res = match.game.move({
      from: data.from,
      to: data.to,
      promotion: data.promotion || 'q'
    });

    // If move was rejected locally (desync recovery), recover using authoritative FEN
    if (!res && data.fen) {
      if (window.logger) {
        window.logger.warn('DESYNC', 'Локальный движок не нашел легальный ход, восстанавливаем состояние по FEN', {
          data,
          localFenBefore: match.game.fen(),
          targetFen: data.fen,
          turn: match.game.turn()
        });
      }
      console.warn('Remote move failed locally. Recovering state via FEN:', data);
      const loaded = match.game.load(data.fen);
      if (loaded) {
        res = {
          from: data.from,
          to: data.to,
          captured: false,
          flags: ''
        };
      }
    } else if (res && data.fen && match.game.fen() !== data.fen) {
      if (window.logger) {
        window.logger.info('DESYNC', 'Синхронизация микро-расхождений FEN с соперником', { targetFen: data.fen });
      }
      match.game.load(data.fen);
    }

    if (res) {
      match.boardUI.lastMove = { from: data.from, to: data.to };
      const movedColor = res.color || match.opponentColor;

      // State Pattern Turn Transition: MOVED ("Походил")
      if (match.deckManager && match.deckManager.turnState) {
        match.deckManager.turnState.onMoveExecuted(movedColor, match.totalMovesCount);
      }

      if (match.deckManager) {
        if (match.deckManager.frozenPieces && match.deckManager.frozenPieces[res.to]) delete match.deckManager.frozenPieces[res.to];
        if (match.deckManager.divineShields && match.deckManager.divineShields[res.to]) delete match.deckManager.divineShields[res.to];
        if (match.deckManager.ironGuards && match.deckManager.ironGuards[res.to]) delete match.deckManager.ironGuards[res.to];
        if (match.deckManager.polymorphedPieces && match.deckManager.polymorphedPieces[res.to]) delete match.deckManager.polymorphedPieces[res.to];
        if (match.deckManager.frostmournePieces && match.deckManager.frostmournePieces[res.to]) delete match.deckManager.frostmournePieces[res.to];
      }

      checkDecreePenalties(res, movedColor, match.totalMovesCount);

      if (match.gameVariant === 'cards') {
        if (match.deckManager && typeof match.deckManager.movePieceBuffs === 'function') {
          const pieceAfter = match.game.get(res.to);
          if (pieceAfter && pieceAfter.color === movedColor) {
            match.deckManager.movePieceBuffs(res.from, res.to);
          }
        }
        if (data.timeWhite !== undefined) match.timerWhite = data.timeWhite;
        if (data.timeBlack !== undefined) match.timerBlack = data.timeBlack;
        updateTimerDisplay();
        renderCardsHand();
        renderActiveDecrees();
        match.boardUI.render();
      } else {
        match.deckManager.tickTurn(movedColor, match.totalMovesCount, match.game);
        advanceTurnMana(match.game.turn());
        renderCardsHand();
        renderActiveDecrees();
        match.boardUI.render();
      }

      if (data.timeWhite !== undefined) match.timerWhite = data.timeWhite;
      if (data.timeBlack !== undefined) match.timerBlack = data.timeBlack;

      if (res.captured) {
        window.sounds.play('capture');
      } else if (res.flags && (res.flags.includes('k') || res.flags.includes('q'))) {
        window.sounds.play('castle');
      } else {
        window.sounds.play('move');
      }

      if (match.game.in_check()) {
        window.sounds.play('check');
      }

      updateGameUI(res);
      checkGameOver();
    } else {
      if (window.logger) {
        window.logger.error('DESYNC', 'КРИТИЧЕСКАЯ ОШИБКА: ход соперника полностью не удалось применить!', {
          data,
          currentFen: match.game.fen(),
          turn: match.game.turn()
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
    const history = match.game.history({ verbose: true });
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
    const board = match.game.board();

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

    if (match.myColor === 'w') {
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
    if (match.gameEnded) return;
    let isCheckmate = match.game.in_checkmate();
    let isStalemate = match.game.in_stalemate();

    if (match.gameVariant === 'cards') {
      const defendingColor = match.game.turn();
      const currentDeck = (match.mode === 'bot' && defendingColor === match.opponentColor) ? match.botDeckManager : match.deckManager;

      // In cards mode, if threatened with mate, give player with cards a chance to cast a spell!
      if (isCheckmate) {
        if (defendingColor === match.myColor && currentDeck && currentDeck.hand && currentDeck.hand.length > 0) {
          showToast('⚠️ ВАМ УГРОЖАЕТ МАТ! Используйте карту из руки (например, заморозьте фигуру), чтобы спастись!', 6000);
          return;
        }
        if (match.mode === 'online' && defendingColor === match.opponentColor) {
          showToast('⚠️ Сопернику угрожает мат. Ожидание хода или применения заклинания...', 3500);
          return;
        }
      }

      if (!isCheckmate && !isStalemate) {
        const allMoves = match.game.moves({ verbose: true });
        if (allMoves.length > 0) {
          const playable = allMoves.filter(m => !match.deckManager.isPieceFrozen(m.from));
          if (playable.length === 0) {
            if (match.game.in_check()) {
              if (defendingColor === match.myColor && currentDeck && currentDeck.hand && currentDeck.hand.length > 0) {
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
      const winner = match.game.turn() === 'w' ? 'Чёрные' : 'Белые';
      endGame('Шах и мат!', `Победили: ${winner}`);
    } else if (isStalemate) {
      endGame('Ничья!', 'Пат — нет ходов.');
    } else if (match.game.in_threefold_repetition()) {
      endGame('Ничья!', 'Троекратное повторение ходов.');
    } else if (match.game.insufficient_material()) {
      endGame('Ничья!', 'Недостаточно материала для мата.');
    } else if (match.game.in_draw()) {
      endGame('Ничья!', 'Правило 50 ходов.');
    }
  }

  function endGame(title, desc) {
    if (match.gameEnded) return;
    match.gameEnded = true;
    stopTimer();
    stopTurnTimer();
    hideCardHistoryTooltip();
    let outcome = 'win';
    const lowerTitle = (title || '').toLowerCase();
    const lowerDesc = (desc || '').toLowerCase();
    const myWord = match.myColor === 'w' ? 'белые' : 'чёрные';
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
        turn: match.game.turn(),
        inCheck: match.game.in_check(),
        inCheckmate: match.game.in_checkmate(),
        fen: match.game.fen(),
        totalMoves: match.totalMovesCount
      });
    }
  }

  function startNewGame(config) {
    match.game.reset();
    match.gameEnded = false;
    if (match.game && typeof match.game.set_freeze_fn === 'function') {
      match.game.set_freeze_fn((sq) => (match.gameVariant === 'cards' && match.deckManager) ? match.deckManager.isPieceFrozen(sq) : false);
    }
    modalGameOver.classList.add('hidden');
    moveHistoryEl.innerHTML = '';
    chatMessagesEl.innerHTML = '';

    match.gameVariant = config.variant || gameVariantSelect.value;
    botMulliganUsed = false;
    applyMonetizationBoardAndPieces();
    match.deckManager.reset();
    match.deckManager.turnState.onTurnStart('w', 0);
    match.totalMovesCount = 0;
    cancelTargeting();

    match.timeInitial = config.time ?? 600;
    match.timerWhite = match.timeInitial;
    match.timerBlack = match.timeInitial;

    match.myColor = config.myColor || 'w';
    match.opponentColor = match.myColor === 'w' ? 'b' : 'w';

    if (window.logger) {
      window.logger.info('GAME', `Старт партии: Вы играете за [${match.myColor === 'w' ? 'Белые' : 'Чёрные'}], режим: ${match.mode}`, {
        config,
        time: match.timeInitial,
        variant: match.gameVariant
      });
    }

    nameBottomEl.textContent = `${match.myName} (${match.myColor === 'w' ? 'Белые' : 'Чёрные'})`;
    nameTopEl.textContent = `${match.opponentName} (${match.opponentColor === 'w' ? 'Белые' : 'Чёрные'})`;

    if (!match.boardUI) {
      initBoard();
    } else {
      match.boardUI.setOrientation(match.myColor);
      match.boardUI.deckManager = match.gameVariant === 'cards' ? match.deckManager : null;
      match.boardUI.options.deckManager = match.boardUI.deckManager;
      match.boardUI.options.playerColor = (match.mode === 'online' || match.mode === 'bot') ? match.myColor : null;
      match.boardUI.options.hasMovedThisTurn = () => match.hasMovedThisTurn && match.gameVariant === 'cards';
      match.boardUI.setGame(match.game);
    }

    if (match.gameVariant === 'cards') {
      cardPlayHistory.length = 0;
      renderCardHistory();
      match.hasMovedThisTurn = false;
      match.currentTurnPlayer = 'w';
      match.manaWhite = { current: 1, max: 1, turnCount: 1 };
      match.manaBlack = { current: 1, max: 1, turnCount: 1 };

      const activeDeck = (typeof window.DeckStorage !== 'undefined') ? window.DeckStorage.getActiveDeck() : null;
      const activeCardIds = (config && config.deckCards) ? config.deckCards : (activeDeck ? activeDeck.cards : null);
      match.deckManager = new CardDeckManager(activeCardIds);
      match.deckManager.initMana(1);
      if (match.boardUI) {
        match.boardUI.deckManager = match.deckManager;
        match.boardUI.options.deckManager = match.deckManager;
      }

      // Deal 2 starting cards
      match.deckManager.drawCard();
      match.deckManager.drawCard();
      if (match.mode === 'bot') {
        const botPreset = (typeof window.DeckStorage !== 'undefined') ? window.DeckStorage.getRandomPreset() : null;
        match.botDeckManager = new CardDeckManager(botPreset ? botPreset.cards : null);
        match.botDeckManager.initMana(1);
        match.botDeckManager.drawCard();
        match.botDeckManager.drawCard();
      } else {
        match.botDeckManager = null;
      }
      updateManaDisplay();
      renderCardsHand();
      renderActiveDecrees();
      startTurnTimer('w');
    } else {
      if (cardHistorySidebar) cardHistorySidebar.classList.add('hidden');
      if (turnTimerDock) turnTimerDock.classList.add('hidden');
      stopTurnTimer();
      match.botDeckManager = null;
      updateManaDisplay();
      renderCardsHand();
      renderActiveDecrees();
    }

    updateTimerDisplay();
    updateCapturedPieces();
    switchScreen(screenGame);
    startTimer();
  }

  // --- Single Player vs Bot ---
  btnPlayBot.addEventListener('click', () => {
    match.mode = 'bot';
    botDifficulty = selectBotLevel.value;
    match.opponentName = `Бот (${botDifficulty.toUpperCase()})`;
    const timeVal = parseInt(selectTimeControl.value, 10);

    let side = selectColor.value;
    if (side === 'random') side = Math.random() < 0.5 ? 'w' : 'b';

    startNewGame({
      time: timeVal,
      variant: gameVariantSelect.value,
      myColor: side
    });

    if (side === 'b') {
      if (match.gameVariant === 'cards') {
        startTurnTimer('w');
        executeBotTurnSequence();
      } else {
        setTimeout(() => {
          const botMove = bot.getBestMove(match.game, botDifficulty, null);
          if (botMove) {
            const res = match.game.move(botMove);
            match.boardUI.lastMove = { from: res.from, to: res.to };
            match.boardUI.render();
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
    match.mode = 'pass';
    match.myName = 'Игрок 1';
    match.opponentName = 'Игрок 2';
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
    if (match.game.game_over()) return;
    if (await showAppConfirm('Сдаться', 'Вы уверены, что хотите сдаться?', 'Сдаться', true)) {
      if (match.mode === 'online') match.network.sendResign(match.myColor);
      endGame('Поражение', 'Вы сдались.');
    }
  }

  function handleOfferDraw() {
    toggleGameMenu(true);
    if (match.mode === 'online') {
      match.network.sendDrawOffer();
      showToast('Предложение ничьей отправлено сопернику...');
    } else {
      endGame('Ничья!', 'По согласию сторон.');
    }
  }

  function handleFlipBoard() {
    toggleGameMenu(true);
    if (match.boardUI) match.boardUI.flip();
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
    const isLiveOnline = (match.mode === 'online' && !match.gameEnded && match.network && match.network.isConnected());
    if (!isLiveOnline || await showAppConfirm('Выйти в лобби', 'Покинуть онлайн-партию и вернуться в главное меню?', 'Выйти', true)) {
      if (isLiveOnline) {
        try { match.network.sendResign(match.myColor); } catch(e){}
      }
      stopTimer();
      try { match.network.cleanup(); } catch(e){}
      if (modalGameOver) modalGameOver.classList.add('hidden');
      if (window.monetization && match.gameEnded) {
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
      if (match.pendingCard) cancelTargeting();
    }
    // Hotkey C or I to toggle cards inventory
    if ((e.key === 'c' || e.key === 'C' || e.key === 'i' || e.key === 'I') && match.mode && screenGame && !screenGame.classList.contains('hidden') && !e.target.matches('input, textarea')) {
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
    if (match.mode === 'online') {
      match.network.sendRematchOffer();
      showToast('Предложение реванша отправлено...');
    } else {
      if (window.monetization && match.gameEnded) {
        await window.monetization.maybeShowPostMatchInterstitial();
      }
      const newColor = match.myColor === 'w' ? 'b' : 'w';
      startNewGame({ time: match.timeInitial, myColor: newColor, variant: match.gameVariant });
    }
  });

  if (btnReturnLobby) {
    btnReturnLobby.addEventListener('click', async () => {
      const wasOver = match.gameEnded;
      if (modalGameOver) modalGameOver.classList.add('hidden');
      stopTimer();
      try { match.network.cleanup(); } catch(e){}
      if (window.monetization && wasOver) {
        await window.monetization.maybeShowPostMatchInterstitial();
      }
      switchScreen(screenLobby);
      showToast('🏠 Вы вернулись в главное меню');
    });
  }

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

  const { joinOnlineRoom } = createOnlineSession({
    btnCreateOnline,
    match,
    selectColor,
    selectTimeControl,
    gameVariantSelect,
    switchScreen,
    screenWaiting,
    showToast,
    screenLobby,
    btnJoinOnline,
    inputJoinCode,
    startNewGame,
    applyShadowSwap,
    applyVoidTeleport,
    applyCardEffect,
    handleRemoteMove,
    advanceTurnMana,
    startTurnTimer,
    renderCardsHand,
    renderActiveDecrees,
    updateTimerDisplay,
    updateCapturedPieces,
    receiveChatMessage,
    showAppConfirm,
    endGame
  });

  if (initialRoom && initialRoom.length >= 4) {
    inputJoinCode.value = initialRoom;
    joinOnlineRoom(initialRoom);
  }

  if (urlParams.get('test_bot')) {
    setTimeout(() => {
      btnPlayBot.click();
      if (match.deckManager) {
        match.deckManager.drawCard();
        match.deckManager.drawCard();
        match.deckManager.drawCard();
        renderCardsHand();
      }
    }, 150);
  } else if (urlParams.get('test_inv')) {
    btnPlayBot.click();
    if (match.deckManager) {
      match.deckManager.drawCard();
      match.deckManager.drawCard();
      match.deckManager.drawCard();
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
      if (match.deckManager) {
        const curseCard = CARDS_DATABASE.find(c => c.id === 'curse_knight');
        if (curseCard) match.deckManager.addDecree(curseCard, 'b'); // enemy curse on white
        match.deckManager.freezePiece('f3', 'w', 1);
        match.deckManager.forbiddenSquares['d5'] = { turns: 2, byPlayer: 'b' };
        renderActiveDecrees();
        if (match.boardUI) match.boardUI.render();
      }
    }, 200);
  } else if (urlParams.get('test_effect_modal')) {
    setTimeout(() => {
      btnPlayBot.click();
      if (match.deckManager) {
        const curseCard = CARDS_DATABASE.find(c => c.id === 'curse_knight');
        if (curseCard) match.deckManager.addDecree(curseCard, 'b'); // enemy curse on white
        match.deckManager.freezePiece('f3', 'w', 1);
        match.deckManager.forbiddenSquares['d5'] = { turns: 2, byPlayer: 'b' };
        renderActiveDecrees();
        if (match.boardUI) match.boardUI.render();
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
      if (match.mode !== 'bot' || match.gameVariant !== 'cards' || botMulliganUsed || match.gameEnded || !window.monetization) return;
      const count = match.deckManager.hand.length;
      if (!count) return;
      const adRes = await window.monetization.showRewardedAd('Пересдать карты в руке (против ИИ)');
      if (!adRes.rewarded) {
        showToast('Пересдача отменена');
        return;
      }
      botMulliganUsed = true;
      match.deckManager.deck.push(...match.deckManager.hand.map(c => c.id));
      match.deckManager.hand = [];
      for (let i = match.deckManager.deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [match.deckManager.deck[i], match.deckManager.deck[j]] = [match.deckManager.deck[j], match.deckManager.deck[i]];
      }
      for (let i = 0; i < count; i++) match.deckManager.drawCard();
      renderCardsHand();
      showToast('🎲 Карты в руке пересданы!');
    });
  }

  setupWebAdSimulator();
  if (window.monetization) {
    window.monetization.onChange(() => refreshMonetizationUI());
    window.monetization.connectBilling();
    window.monetization.init();
    window.monetization.showLobbyBanner();
    refreshMonetizationUI();
  }

  // Register Android / PWA Service Worker (works over HTTPS or localhost)
  if (!window.Capacitor?.isNativePlatform?.() && 'serviceWorker' in navigator &&
      (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
});
