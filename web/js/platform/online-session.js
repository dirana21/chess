function createOnlineSession({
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
  appendChatMessage,
  showAppConfirm,
  endGame
}) {
  // Waiting screen
  const displayRoomCode = document.getElementById('display-room-code');
  const displayRoomLink = document.getElementById('display-room-link');
  const btnCopyLink = document.getElementById('btn-copy-link');
  const btnCancelWait = document.getElementById('btn-cancel-wait');

  let pendingOnlineConfig = null;
  let awaitingInit = false;
  // --- Online Multiplayer Setup ---
  btnCreateOnline.addEventListener('click', async () => {
    if (!window.chessAudience?.allowsNetworkAndStore()) {
      showToast('Онлайн доступен только в профиле взрослого.');
      return;
    }
    match.mode = 'online';
    const chosenSide = selectColor.value; // 'w', 'b', 'random'
    let hostSide = chosenSide;
    if (hostSide === 'random') {
      hostSide = Math.random() < 0.5 ? 'w' : 'b';
    }
    const guestSide = hostSide === 'w' ? 'b' : 'w';
    const timeVal = parseInt(selectTimeControl.value, 10);
    const chosenVariant = gameVariantSelect.value;

    const roomCode = match.network.generateRoomCode();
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
      await match.network.createRoom(roomCode, config);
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
    await window.chessAudience?.ready;
    if (!window.chessAudience?.allowsNetworkAndStore()) {
      showToast('Онлайн доступен только в профиле взрослого.');
      return;
    }
    match.mode = 'online';
    awaitingInit = true;
    showToast(`Подключение к комнате ${code}...`);
    try {
      await match.network.joinRoom(code);
    } catch (err) {
      awaitingInit = false;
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
    match.network.cleanup();
    switchScreen(screenLobby);
  });

  // Network Events
  match.network.on('connected', (info) => {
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

  match.network.on('init', (config) => {
    if (!awaitingInit || match.mode !== 'online' || !config) return;
    awaitingInit = false;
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

  match.network.on('cardPlay', (data) => {
    if (data.action === 'shadow_swap' && data.extraData) {
      applyShadowSwap(data.extraData.knightSq, data.extraData.pawnSq, true, data.card);
    } else if (data.action === 'void_teleport' && data.extraData) {
      applyVoidTeleport(data.extraData.fromSq, data.extraData.toSq, true, data.card);
    } else {
      applyCardEffect(data.card, data.targetSquare, true);
    }
    if (data.fen && match.game.fen() !== data.fen) {
      console.warn('Syncing board FEN with remote card state:', data.fen);
      match.game.load(data.fen);
      if (match.boardUI) match.boardUI.render();
    }
  });

  match.network.on('move', (data) => {
    handleRemoteMove(data);
  });

  match.network.on('endTurn', (data) => {
    if (match.gameVariant !== 'cards' || match.gameEnded || match.currentTurnPlayer !== match.opponentColor) return;
    if (match.game.turn() === match.opponentColor) {
      match.totalMovesCount++;
    }
    if (data && data.fen && match.game.fen() !== data.fen) {
      match.game.load(data.fen);
    }
    if (match.deckManager) {
      match.deckManager.tickTurn(match.opponentColor, match.totalMovesCount, match.game);
    }
    match.currentTurnPlayer = match.myColor;
    advanceTurnMana(match.myColor);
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
  });

  match.network.on('chat', (data) => {
    window.sounds.play('notify');
    appendChatMessage(data.sender, data.text);
  });

  match.network.on('drawOffer', async () => {
    window.sounds.play('notify');
    if (await showAppConfirm('Ничья', 'Соперник предлагает ничью. Согласиться?', 'Согласиться')) {
      match.network.sendDrawAccept();
      endGame('Ничья!', 'Игроки согласились на ничью.');
    } else {
      match.network.sendDrawDecline();
    }
  });

  match.network.on('drawAccept', () => {
    endGame('Ничья!', 'Соперник принял предложение о ничьей.');
  });

  match.network.on('drawDecline', () => {
    showToast('Соперник отклонил предложение о ничьей.');
  });

  match.network.on('resign', () => {
    endGame('Победа!', 'Соперник сдался.');
  });

  match.network.on('rematchOffer', async () => {
    if (await showAppConfirm('Реванш', 'Соперник предлагает реванш! Сыграть снова?', 'Играть')) {
      const newColor = match.myColor === 'w' ? 'b' : 'w';
      match.network.sendRematchAccept({ time: match.timeInitial, hostSide: newColor, guestSide: match.myColor });
      startNewGame({ time: match.timeInitial, myColor: newColor, variant: match.gameVariant });
    }
  });

  match.network.on('rematchAccept', (data) => {
    const newColor = match.myColor === 'w' ? 'b' : 'w';
    startNewGame({ time: match.timeInitial, myColor: newColor, variant: match.gameVariant });
  });

  match.network.on('disconnected', () => {
    if (window.logger) {
      window.logger.warn('NETWORK', 'Событие network.disconnected: соединение разорвано', { mode: match.mode, gameEnded: match.gameEnded });
    }
    if (match.mode === 'online' && !match.gameEnded && !match.game.game_over()) {
      endGame('Победа!', 'Соперник отключился от игры. Вам автоматически засчитана техническая победа!');
    } else {
      showToast('Соперник отключился.');
    }
  });

  match.network.on('error', (err) => {
    if (window.logger) {
      window.logger.error('NETWORK', `Сетевая ошибка PeerJS/WebRTC: ${err.type || err.message || err}`, err);
    }
    showToast(`⚠️ Ошибка сети: ${err.type || 'Сбой соединения'}. Лог сохранён (кнопка "Логи")`, 5000);
  });

  return { joinOnlineRoom };
}
