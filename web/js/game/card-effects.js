function createCardEffects({ match, showToast, showCardPlayCinematic, updateManaDisplay, recordCardHistory, renderCardsHand, playCardBoardAnimation, triggerCardDraw, renderActiveDecrees, findPieceSquares, updateTimerDisplay }) {
  function isColorKingInCheck(color) {
    if (!match.game) return false;
    if (match.game.turn() === color) return match.game.in_check();
    const parts = match.game.fen().split(' ');
    parts[1] = color;
    parts[3] = '-';
    const probe = new Chess();
    if (!probe.load(parts.join(' '))) return false;
    if (typeof probe.set_freeze_fn === 'function') {
      probe.set_freeze_fn((sq) => (match.gameVariant === 'cards' && match.deckManager) ? match.deckManager.isPieceFrozen(sq) : false);
    }
    return probe.in_check();
  }

  function applyVoidTeleport(fromSquare, toSquare, isRemote = false, card = null) {
    const piece = match.game.get(fromSquare);
    if (!piece || match.game.get(toSquare)) return;

    const casterColor = isRemote ? match.opponentColor : ((match.mode === 'pass') ? ((match.gameVariant === 'cards') ? match.currentTurnPlayer : (match.game ? match.game.turn() : 'w')) : match.myColor);
    const prevFen = match.game.fen();

    match.game.remove(fromSquare);
    match.game.put(piece, toSquare);
    match.game.load(match.game.fen());

    if (!isRemote && match.hasMovedThisTurn && isColorKingInCheck(casterColor)) {
      match.game.load(prevFen);
      if (window.sounds) window.sounds.play('illegal');
      showToast('⚠️ Нельзя подставлять своего Короля под шах после хода!');
      return;
    }

    if (match.deckManager && typeof match.deckManager.movePieceBuffs === 'function') {
      match.deckManager.movePieceBuffs(fromSquare, toSquare);
    }

    const activeCard = card || match.pendingCard || { name: 'Портал Бездны', icon: '🌀', manaCost: 4 };
    showCardPlayCinematic(activeCard, !isRemote, `${fromSquare.toUpperCase()} ➔ ${toSquare.toUpperCase()}`);

    const cost = activeCard.manaCost || 4;
    if (casterColor === 'w') {
      match.manaWhite.current = Math.max(0, match.manaWhite.current - cost);
    } else {
      match.manaBlack.current = Math.max(0, match.manaBlack.current - cost);
    }
    if (!isRemote && match.deckManager) match.deckManager.spendMana(cost);
    if (isRemote && match.botDeckManager) match.botDeckManager.spendMana(cost);
    updateManaDisplay();

    if (!isRemote) {
      if (activeCard && activeCard.instanceId) match.deckManager.removeCard(activeCard.instanceId);
      if (match.mode === 'online') {
        match.network.sendCardPlay(activeCard, toSquare, match.myColor, 'void_teleport', { fromSq: fromSquare, toSq: toSquare }, match.game.fen());
      }
    }

    if (window.sounds) window.sounds.play('thunder');
    showToast(`🌀 «Портал Бездны»: фигура перемещена с ${fromSquare.toUpperCase()} на ${toSquare.toUpperCase()}!`);
    match.boardUI.lastMove = { from: fromSquare, to: toSquare };
    recordCardHistory(activeCard, casterColor, toSquare);
    renderCardsHand();
    if (match.boardUI) match.boardUI.render();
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
    const kPiece = match.game.get(knightSq);
    const pPiece = match.game.get(pawnSq);
    if (!kPiece || !pPiece) return;

    const casterColor = isRemote ? match.opponentColor : ((match.mode === 'pass') ? ((match.gameVariant === 'cards') ? match.currentTurnPlayer : (match.game ? match.game.turn() : 'w')) : match.myColor);
    const prevFen = match.game.fen();

    match.game.remove(knightSq);
    match.game.remove(pawnSq);
    match.game.put(kPiece, pawnSq);

    // If pawn lands on rank 1 or 8, promote it to a Knight so it never gets stuck
    const destRank = parseInt(knightSq[1], 10);
    const isPawnOnBackRank = (pPiece.type === 'p') && ((pPiece.color === 'w' && destRank === 1) || (pPiece.color === 'b' && destRank === 8));
    if (isPawnOnBackRank) {
      match.game.put({ type: 'n', color: pPiece.color }, knightSq);
    } else {
      match.game.put(pPiece, knightSq);
    }
    match.game.load(match.game.fen());

    if (!isRemote && match.hasMovedThisTurn && isColorKingInCheck(casterColor)) {
      match.game.load(prevFen);
      if (window.sounds) window.sounds.play('illegal');
      showToast('⚠️ Нельзя подставлять своего Короля под шах после хода!');
      return;
    }

    const activeCard = card || match.pendingCard || { name: 'Обмен теней', icon: '👥', manaCost: 3 };
    const cost = activeCard.manaCost || 3;
    if (casterColor === 'w') {
      match.manaWhite.current = Math.max(0, match.manaWhite.current - cost);
    } else {
      match.manaBlack.current = Math.max(0, match.manaBlack.current - cost);
    }
    if (!isRemote && match.deckManager) match.deckManager.spendMana(cost);
    if (isRemote && match.botDeckManager) match.botDeckManager.spendMana(cost);
    updateManaDisplay();
    recordCardHistory(activeCard, casterColor, pawnSq);

    if (window.sounds) window.sounds.play('castle');

    if (card) {
      showCardPlayCinematic(card, !isRemote, `Конь (${knightSq}) ⇄ Пешка (${pawnSq})`);
    }

    if (window.logger) {
      window.logger.card(isRemote ? match.opponentColor : match.myColor, card, `Конь ${knightSq} ⇄ Пешка ${pawnSq}`, isRemote);
    }

    if (!isRemote && card) {
      match.deckManager.removeCard(card.instanceId);
      if (match.mode === 'online') {
        match.network.sendCardPlay(card, null, match.myColor, 'shadow_swap', { knightSq, pawnSq }, match.game.fen());
      }
      showToast(isPawnOnBackRank
        ? `👥 Обмен теней: Конь переместился на ${pawnSq}, а пешка стала всадником на ${knightSq}!`
        : `👥 Обмен теней: Конь (${knightSq}) и Пешка (${pawnSq}) поменялись местами!`, 4000);
    } else {
      showToast(`👥 Соперник применил «Обмен теней»: Конь и Пешка поменялись местами!`, 4000);
    }

    match.boardUI.lastMove = { from: knightSq, to: pawnSq };
    if (match.deckManager && typeof match.deckManager.swapPieceBuffs === 'function') {
      match.deckManager.swapPieceBuffs(knightSq, pawnSq);
      if (isPawnOnBackRank && match.deckManager.deadlyPoisons && match.deckManager.deadlyPoisons[knightSq]) {
        delete match.deckManager.deadlyPoisons[knightSq];
      }
    }
    renderCardsHand();
    if (match.boardUI) match.boardUI.render();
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

    const casterColor = isRemote ? match.opponentColor : ((match.mode === 'pass') ? ((match.gameVariant === 'cards') ? match.currentTurnPlayer : (match.game ? match.game.turn() : 'w')) : match.myColor);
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
      match.manaWhite.current = Math.max(0, match.manaWhite.current - cost);
    } else {
      match.manaBlack.current = Math.max(0, match.manaBlack.current - cost);
    }
    if (!isRemote && match.deckManager) match.deckManager.spendMana(cost);
    if (isRemote && match.botDeckManager) match.botDeckManager.spendMana(cost);
    updateManaDisplay();
    recordCardHistory(card, casterColor, targetSquare);

    if (!isRemote) {
      match.deckManager.removeCard(card.instanceId);
      if (match.mode === 'online') {
        match.network.sendCardPlay(card, targetSquare, match.myColor, null, null, match.game.fen());
      }
    }

    if (window.logger) {
      window.logger.card(casterColor, card, targetSquare, isRemote);
    }

    // Check if opponent has Counterspell or Spell Reflect secret active!
    if (card.type !== 'decree') {
      const reflectIdx = match.deckManager.activeDecrees.findIndex(d => d.id === 'spell_reflect' && d.owner !== casterColor);
      if (reflectIdx !== -1) {
        const reflectDecree = match.deckManager.activeDecrees.splice(reflectIdx, 1)[0];
        if (window.sounds) window.sounds.play('curse_trigger');
        if (reflectDecree.owner === match.myColor) {
          triggerCardDraw(true);
          triggerCardDraw(true);
          showToast(`🔮 Ваш «Отражающий Щит» сработал! Заклинание «${card.name}» соперника отражено, вы взяли +2 карты!`, 5000);
        } else {
          if (match.botDeckManager) {
            match.botDeckManager.drawCard();
            match.botDeckManager.drawCard();
          }
          showToast(`🔮 «Отражающий Щит» соперника сработал! Ваше заклинание «${card.name}» отражено, соперник взял 2 карты!`, 5000);
        }
        renderCardsHand();
        renderActiveDecrees();
        if (match.boardUI) match.boardUI.render();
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

      const csIdx = match.deckManager.activeDecrees.findIndex(d => d.id === 'counterspell' && d.owner !== casterColor);
      if (csIdx !== -1) {
        match.deckManager.activeDecrees.splice(csIdx, 1);
        if (window.sounds) window.sounds.play('curse_trigger');
        if (casterColor === match.myColor) {
          showToast(`🔮 «Антимагическая Сфера» соперника сработала! Ваше заклинание «${card.name}» нейтрализовано!`, 5000);
        } else {
          showToast(`🔮 Ваша «Антимагическая Сфера» сработала! Заклинание соперника «${card.name}» нейтрализовано!`, 5000);
        }
        renderCardsHand();
        renderActiveDecrees();
        if (match.boardUI) match.boardUI.render();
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
      match.deckManager.addDecree(card, casterColor, match.totalMovesCount);
      const enemyCol = casterColor === 'w' ? 'b' : 'w';
      animOpts.fxTheme = 'curse';
      animOpts.boardWave = true;

      if (card.id === 'forbidden_square' && targetSquare) {
        const addedDecree = match.deckManager.activeDecrees[match.deckManager.activeDecrees.length - 1];
        if (addedDecree) addedDecree.targetSquare = targetSquare;
        match.deckManager.setForbiddenSquare(targetSquare, casterColor, card.duration || 3, match.totalMovesCount);
        animOpts.affectedSquares = [targetSquare];
        animOpts.boardWave = false;
        animOpts.label = `☠️ МЕТКА (${targetSquare.toUpperCase()})`;
        if (casterColor === match.myColor) {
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

        if (casterColor === match.myColor) {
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
            const piece = match.boardUI.getPieceAt(targetSquare);
            const targetColor = piece ? piece.color : (casterColor === 'w' ? 'b' : 'w');
            const wasInCheck = match.game.in_check();
            match.deckManager.freezePiece(targetSquare, targetColor, 1, match.totalMovesCount, 'freeze_piece');
            if (window.sounds) window.sounds.play('freeze');
            if (casterColor === match.myColor) {
              if (wasInCheck && !match.game.in_check()) {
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
            match.deckManager.setSmokeArea(smokeSquares, 2, match.totalMovesCount, casterColor);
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
            match.game.put({ type: 'p', color: casterColor }, targetSquare);
            match.game.load(match.game.fen());
            if (window.sounds) window.sounds.play('card_play');
            showToast(`🎺 «Зов Резерва»: Пешка призвана на ${targetSquare}!`);
          }
          break;

        case 'infantry_march':
          animOpts.fxTheme = 'holy';
          if (targetSquare) {
            const piece = match.game.get(targetSquare);
            if (piece && piece.type === 'p') {
              const file = targetSquare[0];
              const rank = parseInt(targetSquare[1], 10);
              const forwardRank = piece.color === 'w' ? rank + 1 : rank - 1;
              const forwardSquare = file + forwardRank;
              if (forwardRank >= 1 && forwardRank <= 8 && !match.game.get(forwardSquare)) {
                match.game.remove(targetSquare);
                const isPromo = (piece.color === 'w' && forwardRank === 8) || (piece.color === 'b' && forwardRank === 1);
                match.game.put({ type: isPromo ? 'q' : 'p', color: piece.color }, forwardSquare);
                match.game.load(match.game.fen());
                match.boardUI.lastMove = { from: targetSquare, to: forwardSquare };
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
          match.deckManager.setKingsShield(casterColor, 2, match.totalMovesCount);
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
          } else if (match.botDeckManager) {
            match.botDeckManager.drawCard();
            match.botDeckManager.drawCard();
          }
          break;

        case 'time_warp':
          animOpts.fxTheme = 'teleport';
          animOpts.boardWave = true;
          animOpts.label = '⏳ +45с / -15с';
          if (window.sounds) window.sounds.play('card_play');
          if (casterColor === 'w') {
            match.timerWhite += 45;
            match.timerBlack = Math.max(5, match.timerBlack - 15);
          } else {
            match.timerBlack += 45;
            match.timerWhite = Math.max(5, match.timerWhite - 15);
          }
          updateTimerDisplay();
          showToast('⏳ Время искажено: +45 сек вам, -15 сек сопернику!');
          break;

        case 'divine_storm': {
          const enemyCol = casterColor === 'w' ? 'b' : 'w';
          const bState = match.game.board();
          const hitSquares = [];
          for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
              const p = bState[r][c];
              if (p && p.color === enemyCol && (p.type === 'n' || p.type === 'b')) {
                const sq = String.fromCharCode(97 + c) + (8 - r);
                match.deckManager.freezePiece(sq, enemyCol, 1, match.totalMovesCount, 'divine_storm');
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
            match.deckManager.addDivineShield(targetSquare, casterColor, 2, match.totalMovesCount);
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
            if (!match.game.get(sq)) {
              match.game.put({ type: 'p', color: casterColor }, sq);
              spawnedSquares.push(sq);
              spawned++;
              if (spawned >= 2) break;
            }
          }
          match.game.load(match.game.fen());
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
            const p = match.game.get(targetSquare);
            if (p && p.color !== casterColor && p.type !== 'k' && p.type !== 'p') {
              match.deckManager.addPolymorph(targetSquare, p.type, p.color, 2, match.totalMovesCount);
              match.game.remove(targetSquare);
              match.game.put({ type: 'p', color: p.color }, targetSquare);
              match.game.load(match.game.fen());
              if (window.sounds) window.sounds.play('curse_trigger');
              showToast(`🐸 «Превращение»: офицер соперника на ${targetSquare.toUpperCase()} обращён в пешку на 2 хода!`, 5000);
            }
          }
          break;

        case 'deadly_poison':
          animOpts.fxTheme = 'poison';
          animOpts.label = '🧪 ЯД (2х)';
          if (targetSquare) {
            match.deckManager.addDeadlyPoison(targetSquare, casterColor, 2, match.totalMovesCount);
            if (window.sounds) window.sounds.play('curse');
            showToast(`🧪 «Смертельный Яд»: пешка на ${targetSquare.toUpperCase()} отравлена! Любой нападавший погибнет.`);
          }
          break;

        case 'whirlwind': {
          const b = match.game.board();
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
              if (!match.game.get(targetSq)) {
                match.game.remove(k.square);
                match.game.put(k.piece, targetSq);
                if (match.deckManager && typeof match.deckManager.movePieceBuffs === 'function') {
                  match.deckManager.movePieceBuffs(k.square, targetSq);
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
            match.game.load(match.game.fen());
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
            match.deckManager.addIronGuard(targetSquare, casterColor, 2, match.totalMovesCount);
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
          } else if (match.botDeckManager) {
            match.botDeckManager.drawCard();
            match.botDeckManager.drawCard();
          }
          break;

        case 'mind_vision': {
          animOpts.fxTheme = 'arcane';
          animOpts.boardWave = true;
          animOpts.label = '👁️ КОПИЯ КАРТЫ';
          if (window.sounds) window.sounds.play('card_play');
          let copied = null;
          if (!isRemote) {
            if (match.botDeckManager && match.botDeckManager.hand.length > 0) {
              copied = match.botDeckManager.hand[Math.floor(Math.random() * match.botDeckManager.hand.length)];
            }
          } else {
            if (match.deckManager.hand.length > 0) {
              copied = match.deckManager.hand[Math.floor(Math.random() * match.deckManager.hand.length)];
            }
          }
          if (!copied) {
            copied = match.deckManager.deck[Math.floor(Math.random() * match.deckManager.deck.length)];
          }
          if (!isRemote) {
            if (match.deckManager.hand.length < match.deckManager.maxHandSize) {
              match.deckManager.hand.push({ ...copied, instanceId: 'c_' + Math.random().toString(36).substr(2, 9) });
              renderCardsHand();
              showToast(`👁️ «Взгляд в Разум»: скопирована карта «${copied.name}»!`);
            } else {
              showToast('🃏 Рука заполнена (макс. 4 карты).');
            }
          } else {
            if (match.botDeckManager && match.botDeckManager.hand.length < match.botDeckManager.maxHandSize) {
              match.botDeckManager.hand.push({ ...copied, instanceId: 'c_' + Math.random().toString(36).substr(2, 9) });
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
            match.deckManager.freezePiece(targetSquare, oppCol, 1, match.totalMovesCount, 'confusion_step');
            if (window.sounds) window.sounds.play('freeze');
            showToast(`💫 «Астральное Оглушение»: фигура на ${targetSquare.toUpperCase()} застыла во льду на 1 ход!`);
          }
          break;

        case 'meteor_strike':
          animOpts.fxTheme = 'fire';
          animOpts.label = '☄️ УНИЧТОЖЕНА!';
          if (targetSquare) {
            const p = match.game.get(targetSquare);
            if (p && p.color !== casterColor && ['p', 'b', 'n'].includes(p.type)) {
              match.game.remove(targetSquare);
              match.game.load(match.game.fen());
              if (window.sounds) window.sounds.play('explosion');
              showToast(`☄️ «Метеоритный Удар»: фигура на ${targetSquare.toUpperCase()} стёрта с доски!`, 5000);
            }
          }
          break;

        case 'blessing_kings':
          animOpts.fxTheme = 'crown';
          animOpts.label = '🌟 ПЕШКА ➔ КОНЬ!';
          if (targetSquare) {
            const p = match.game.get(targetSquare);
            if (p && p.type === 'p') {
              match.game.remove(targetSquare);
              match.game.put({ type: 'n', color: casterColor }, targetSquare);
              match.game.load(match.game.fen());
              if (window.sounds) window.sounds.play('castle');
              showToast(`🌟 «Благословение Королей»: Пешка на ${targetSquare.toUpperCase()} стала верным Конём!`);
            }
          }
          break;

        case 'holy_well': {
          const frozenOwn = Object.keys(match.deckManager.frozenPieces || {}).filter(sq => match.deckManager.frozenPieces[sq]?.color === casterColor);
          match.deckManager.cleanseFrozen(casterColor);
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
          if (targetSquare && !match.game.get(targetSquare)) {
            match.game.put({ type: 'n', color: casterColor }, targetSquare);
            match.game.load(match.game.fen());
            if (window.sounds) window.sounds.play('card_play');
            showToast(`🕊️ «Великое Возрождение»: Конь призван на клетку ${targetSquare.toUpperCase()}!`);
          }
          break;

        case 'frostmourne':
          animOpts.fxTheme = 'ice';
          animOpts.label = '🗡️ ЧАРЫ ЛЬДА (2х)';
          if (targetSquare) {
            const p = match.boardUI ? match.boardUI.getPieceAt(targetSquare) : match.game.get(targetSquare);
            if (p && p.color === casterColor && p.type !== 'k') {
              const casterAlreadyMoved = isRemote ? (match.game.turn() !== casterColor) : match.hasMovedThisTurn;
              match.deckManager.addFrostmourne(targetSquare, casterColor, 2, match.totalMovesCount, casterAlreadyMoved);
              if (window.sounds) window.sounds.play('divine_shield');
              showToast(casterColor === match.myColor
                ? `🗡️ «Ледяная Скорбь»: ваша фигура на ${targetSquare.toUpperCase()} зачарована на 2 хода! Взятия заморозят врагов рядом.`
                : `🗡️ «Ледяная Скорбь»: соперник зачаровал фигуру на ${targetSquare.toUpperCase()}!`);
            }
          }
          break;

        case 'shadow_bolt':
          animOpts.fxTheme = 'curse';
          if (targetSquare) {
            const p = match.game.get(targetSquare);
            if (p && p.color !== casterColor && p.type !== 'k') {
              const rankNum = parseInt(targetSquare[1], 10);
              const backRank = p.color === 'w' ? rankNum - 1 : rankNum + 1;
              if (backRank >= 1 && backRank <= 8) {
                const backSq = targetSquare[0] + backRank;
                if (!match.game.get(backSq)) {
                  match.game.remove(targetSquare);
                  match.game.put(p, backSq);
                  match.game.load(match.game.fen());
                  if (match.deckManager && typeof match.deckManager.movePieceBuffs === 'function') {
                    match.deckManager.movePieceBuffs(targetSquare, backSq);
                  }
                  if (match.boardUI) match.boardUI.lastMove = { from: targetSquare, to: backSq };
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
          const cleansedSquares = Object.keys(match.deckManager.frozenPieces || {}).filter(sq => match.deckManager.frozenPieces[sq]?.color === casterColor);
          match.deckManager.activeDecrees = match.deckManager.activeDecrees.filter(d => d.owner === casterColor);
          let thawed = 0;
          for (const sq in match.deckManager.frozenPieces) {
            const fp = match.deckManager.frozenPieces[sq];
            const p = match.game.get(sq);
            if ((p && p.color === casterColor) || fp.color === casterColor) {
              delete match.deckManager.frozenPieces[sq];
              thawed++;
            }
          }
          let clearedTraps = 0;
          if (match.deckManager.forbiddenSquares) {
            for (const sq in match.deckManager.forbiddenSquares) {
              const trap = match.deckManager.forbiddenSquares[sq];
              if (trap.byPlayer === enemyCol || trap.owner === enemyCol) {
                delete match.deckManager.forbiddenSquares[sq];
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
              const p = match.game.get(sq);
              if (p && p.color === enemyCol && p.type === 'p') {
                match.deckManager.freezePiece(sq, enemyCol, 1, match.totalMovesCount, 'arrow_volley');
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
            const rook = match.game.get(targetSquare);
            if (rook && rook.color === casterColor && rook.type === 'r') {
              let kingSq = null;
              const b = match.game.board();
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
                const kingPiece = match.game.get(kingSq);
                match.game.remove(targetSquare);
                match.game.remove(kingSq);
                match.game.put(kingPiece, targetSquare);
                match.game.put(rook, kingSq);
                match.game.load(match.game.fen());
                if (window.sounds) window.sounds.play('castle');
                match.boardUI.lastMove = { from: kingSq, to: targetSquare };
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
                  const p = match.game.get(sq);
                  if (p && p.color === enemyCol && p.type !== 'k') {
                    match.deckManager.freezePiece(sq, enemyCol, 1, match.totalMovesCount, 'chain_lightning');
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
          const b = match.game.board();
          for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
              const p = b[r][c];
              if (p && p.color === casterColor && p.type === 'p') {
                const sq = String.fromCharCode(97 + c) + (8 - r);
                match.deckManager.addIronGuard(sq, casterColor, 2, match.totalMovesCount);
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
            match.timerWhite = Math.max(1, match.timerWhite - 20);
          } else {
            match.timerBlack = Math.max(1, match.timerBlack - 20);
          }
          updateTimerDisplay();
          if (!isRemote) {
            triggerCardDraw(true);
            triggerCardDraw(true);
          } else if (match.botDeckManager) {
            match.botDeckManager.drawCard();
            match.botDeckManager.drawCard();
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
          const b = match.game.board();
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
                  if (match.game.get(forwardSq) && c > 0) {
                    const leftSq = String.fromCharCode(97 + c - 1) + (8 - r);
                    toShift.push({ currentSq, leftSq, piece: p });
                  }
                }
              }
            }
          }
          toShift.forEach(item => {
            if (!match.game.get(item.leftSq)) {
              match.game.remove(item.currentSq);
              match.game.put(item.piece, item.leftSq);
              if (match.deckManager && typeof match.deckManager.movePieceBuffs === 'function') {
                match.deckManager.movePieceBuffs(item.currentSq, item.leftSq);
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
            match.game.load(match.game.fen());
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
            if (match.botDeckManager && match.botDeckManager.hand.length > 0) {
              const idx = Math.floor(Math.random() * match.botDeckManager.hand.length);
              stolen = match.botDeckManager.hand.splice(idx, 1)[0];
            }
            if (!stolen) {
              stolen = match.deckManager.deck[Math.floor(Math.random() * match.deckManager.deck.length)];
            }
            if (match.deckManager.hand.length < match.deckManager.maxHandSize) {
              match.deckManager.hand.push({ ...stolen, instanceId: 'c_' + Math.random().toString(36).substr(2, 9) });
              renderCardsHand();
              showToast(`📖 «Похищение Магии»: вы украли карту «${stolen.name}» из руки противника!`);
            } else {
              showToast('🃏 Рука заполнена (макс. 4 карты).');
            }
          } else {
            if (match.deckManager.hand.length > 0) {
              const idx = Math.floor(Math.random() * match.deckManager.hand.length);
              stolen = match.deckManager.hand.splice(idx, 1)[0];
              renderCardsHand();
            }
            if (match.botDeckManager && stolen && match.botDeckManager.hand.length < match.botDeckManager.maxHandSize) {
              match.botDeckManager.hand.push({ ...stolen, instanceId: 'c_' + Math.random().toString(36).substr(2, 9) });
            }
            showToast(`⚠️ «Похищение Магии»: противник украл карту «${stolen ? stolen.name : 'заклинание'}» из вашей руки!`);
          }
          break;
        }

        case 'blizzard': {
          const oppCol = casterColor === 'w' ? 'b' : 'w';
          const b = match.game.board();
          let frozenCount = 0;
          const frozenSquares = [];
          for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
              const p = b[r][c];
              if (p && p.color === oppCol && p.type !== 'k') {
                const sq = String.fromCharCode(97 + c) + (8 - r);
                match.deckManager.freezePiece(sq, oppCol, 1, match.totalMovesCount, 'blizzard');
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
          showToast(casterColor === match.myColor
            ? `❄️ «Снежная Буря»: ${frozenCount} фигур противника закованы в лёд на 1 ход!`
            : `❄️ «Снежная Буря»: вся ваша армия закована в лёд на 1 ход!`, 6000);
          break;
        }

        case 'fire_trail':
          animOpts.fxTheme = 'fire';
          animOpts.label = '🔥 ОГНЕННЫЙ СЛЕД (2х)';
          if (targetSquare) {
            match.deckManager.addFireTrail(targetSquare, casterColor, 2, match.totalMovesCount);
            if (window.sounds) window.sounds.play('explosion');
            showToast(`🔥 «Огненный След»: клетка ${targetSquare.toUpperCase()} охвачена пламенем на 2 хода!`);
          }
          break;

        case 'coronation':
          animOpts.fxTheme = 'crown';
          animOpts.label = '👑 КОРОНАЦИЯ ➔ ♕!';
          if (targetSquare) {
            const p = match.game.get(targetSquare);
            if (p && p.color === casterColor && (p.type === 'r' || p.type === 'b' || p.type === 'n')) {
              match.game.remove(targetSquare);
              match.game.put({ type: 'q', color: casterColor }, targetSquare);
              match.game.load(match.game.fen());
              if (window.sounds) window.sounds.play('castle');
              showToast(`👑 «Коронация»: ваша фигура на ${targetSquare.toUpperCase()} возвысилась до Ферзя!`, 6000);
            }
          }
          break;
      }
    }

    renderCardsHand();
    renderActiveDecrees();
    if (match.boardUI) match.boardUI.render();
    playCardBoardAnimation(card, animOpts);
  }

  function vaporizeDoomsdayPawn(victimColor) {
    const b = match.game.board();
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
      match.game.remove(targetPawnSq);
      match.game.load(match.game.fen());
      if (match.deckManager) match.deckManager.syncWithBoard(match.game);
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
    if (match.gameVariant !== 'cards') return;
    const ply = (currentPly !== null && currentPly !== undefined) ? currentPly : match.totalMovesCount;

    // Check if movedColor violated any decrees set by opponent
    const opponent = movedColor === 'w' ? 'b' : 'w';
    const decrees = match.deckManager.activeDecrees.filter(d => d.owner === opponent);

    decrees.forEach(d => {
      // 1. Curse Knight
      if (d.id === 'curse_knight' && moveResult.piece === 'n') {
        match.deckManager.freezePiece(moveResult.to, movedColor, 1, ply, 'curse_knight');
        if (window.sounds) {
          window.sounds.play('curse_trigger');
          setTimeout(() => window.sounds.play('freeze'), 150);
        }
        if (movedColor === match.myColor) {
          showToast(`⚠️ «Оковы Кентавра»: вы походили Конём — ваш конь на ${moveResult.to.toUpperCase()} застыл во льду на 1 ход!`, 4500);
        } else {
          showToast(`⚔️ Ваш указ «Оковы Кентавра» сработал: конь соперника на ${moveResult.to.toUpperCase()} застыл во льду!`, 4500);
        }
      }

      // 2. Curse Rook
      if (d.id === 'curse_rook' && moveResult.piece === 'r') {
        if (d.owner === match.myColor) {
          if (window.sounds) window.sounds.play('card_draw');
          triggerCardDraw();
          showToast('🎁 Ваш указ «Осадный Налог» сработал: соперник походил Ладьёй, вы получаете +1 карту!');
        } else if (match.botDeckManager && d.owner === match.opponentColor) {
          match.botDeckManager.drawCard();
          showToast('⚠️ «Осадный Налог»: вы походили Ладьёй — соперник получил +1 бонусную карту!', 4500);
        }
      }

      // 3. Tax Castle
      if (d.id === 'tax_castle' && (moveResult.flags.includes('k') || moveResult.flags.includes('q'))) {
        match.deckManager.freezePiece(moveResult.to, movedColor, 1, ply, 'tax_castle');
        if (window.sounds) {
          window.sounds.play('curse_trigger');
          setTimeout(() => window.sounds.play('freeze'), 150);
        }
        if (movedColor === match.myColor) {
          showToast('⚠️ «Запрет на Бункер»: вы совершили рокировку — ваш Король застыл во льду на 1 ход!', 4500);
        } else {
          showToast('⚔️ Ваш указ «Запрет на Бункер» сработал: Король соперника застыл во льду за рокировку!', 4500);
        }
      }

      // 4. Blood Tribute
      if (d.id === 'blood_tribute' && moveResult.captured) {
        match.deckManager.freezePiece(moveResult.to, movedColor, 1, ply, 'blood_tribute');
        if (window.sounds) {
          window.sounds.play('curse_trigger');
          setTimeout(() => window.sounds.play('freeze'), 150);
        }
        if (movedColor === match.myColor) {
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
          match.deckManager.freezePiece(moveResult.to, movedColor, 1, ply, 'explosive_trap');
          d.duration = 0;
          d.state = EFFECT_STATE.EXPIRED;
          if (window.sounds) {
            window.sounds.play('curse_trigger');
            setTimeout(() => window.sounds.play('freeze'), 150);
          }
          if (movedColor === match.myColor) {
            showToast(`💣 «Взрывная Ловушка»: вы шагнули на территорию врага — фигура на ${moveResult.to.toUpperCase()} застыла во льду!`, 4500);
          } else {
            showToast(`💣 Ваша «Взрывная Ловушка» сдетонировала: фигура соперника на ${moveResult.to.toUpperCase()} застыла во льду!`, 4500);
          }
        }
      }

      // 6. Gravity Well
      if (d.id === 'gravity_well' && ['d4', 'd5', 'e4', 'e5'].includes(moveResult.to)) {
        match.deckManager.freezePiece(moveResult.to, movedColor, 1, ply, 'gravity_well');
        if (window.sounds) {
          window.sounds.play('curse_trigger');
          setTimeout(() => window.sounds.play('freeze'), 150);
        }
        if (movedColor === match.myColor) {
          showToast(`🕳️ «Гравитационная Воронка»: вы вошли в центр — фигура на ${moveResult.to.toUpperCase()} скована во льду!`, 4500);
        } else {
          showToast(`🕳️ Ваша «Гравитационная Воронка» сработала: фигура соперника на ${moveResult.to.toUpperCase()} скована льдом!`, 4500);
        }
      }

      // 7. Curse Greed
      if (d.id === 'curse_greed' && moveResult.captured === 'p') {
        if (d.owner === match.myColor) {
          triggerCardDraw();
          if (match.botDeckManager && match.botDeckManager.hand.length > 0) match.botDeckManager.hand.splice(0, 1);
          showToast('💰 «Проклятие Жадности»: соперник взял пешку и потерял карту! Вы получаете +1 карту!', 4500);
        } else {
          if (match.deckManager.hand.length > 0) {
            match.deckManager.hand.splice(0, 1);
            renderCardsHand();
          }
          showToast('⚠️ «Проклятие Жадности»: вы взяли пешку соперника и потеряли карту из руки!', 4500);
        }
      }

      // 8. Ice Barrier (1-shot secret: freezes checking attacker)
      if (d.id === 'ice_barrier' && match.game.in_check()) {
        match.deckManager.freezePiece(moveResult.to, movedColor, 1, ply, 'ice_barrier');
        d.duration = 0;
        d.state = EFFECT_STATE.EXPIRED;
        if (window.sounds) {
          window.sounds.play('curse_trigger');
          setTimeout(() => window.sounds.play('freeze'), 150);
        }
        if (movedColor === match.myColor) {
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
            movedColor === match.myColor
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
    match.deckManager.activeDecrees = match.deckManager.activeDecrees.filter(d => d.duration > 0 && d.state !== EFFECT_STATE.EXPIRED);

    // Check Frostmourne capture aura (freezes adjacent enemy pieces)
    if (moveResult.captured && match.deckManager.hasFrostmourne && match.deckManager.hasFrostmourne(moveResult.from)) {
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
            const adjPiece = match.game.get(adjSq);
            if (adjPiece && adjPiece.color === opponent && adjPiece.type !== 'k') {
              match.deckManager.freezePiece(adjSq, opponent, 1, ply, 'frostmourne');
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
    if (match.deckManager.hasFireTrail && match.deckManager.hasFireTrail(moveResult.to)) {
      const ft = match.deckManager.fireTrails[moveResult.to];
      if (ft && ft.color !== movedColor && moveResult.piece !== 'k') {
        match.game.remove(moveResult.to);
        match.game.load(match.game.fen());
        match.deckManager.syncWithBoard(match.game);
        if (window.sounds) window.sounds.play('explosion');
        playCardBoardAnimation({ icon: '🔥', name: 'Огненный След' }, {
          skipCastBeam: true,
          targetSquare: moveResult.to,
          affectedSquares: [moveResult.to],
          fxTheme: 'fire',
          label: '🔥 СГОРЕЛА!'
        });
        if (movedColor === match.myColor) {
          showToast(`🔥 «Огненный След»: ваша фигура на ${moveResult.to.toUpperCase()} сгорела дотла в бушующем пламени!`, 5000);
        } else {
          showToast(`🔥 Фигура соперника на ${moveResult.to.toUpperCase()} сгорела в вашем «Огненном Следе»!`, 5000);
        }
      }
    }

    // Check Deadly Poison retaliation if captured piece was poisoned
    if (moveResult.captured && match.deckManager.hasDeadlyPoison && match.deckManager.hasDeadlyPoison(moveResult.to)) {
      match.game.remove(moveResult.to);
      match.game.load(match.game.fen());
      delete match.deckManager.deadlyPoisons[moveResult.to];
      match.deckManager.syncWithBoard(match.game);
      if (window.sounds) window.sounds.play('curse_trigger');
      playCardBoardAnimation({ icon: '🧪', name: 'Смертельный Яд' }, {
        skipCastBeam: true,
        targetSquare: moveResult.to,
        affectedSquares: [moveResult.to],
        fxTheme: 'poison',
        label: '🧪 ОТРАВЛЕН!'
      });
      if (movedColor === match.myColor) {
        showToast(`🧪 «Смертельный Яд»: ваша нападавшая фигура на ${moveResult.to.toUpperCase()} погибла от яда взятой пешки!`, 5000);
      } else {
        showToast(`🧪 Ваш «Смертельный Яд» сработал: фигура соперника на ${moveResult.to.toUpperCase()} уничтожена ядом!`, 5000);
      }
    }

    // Check forbidden square trigger (only enemy pieces trigger the trap)
    const trap = match.deckManager.forbiddenSquares[moveResult.to];
    if (trap && trap.byPlayer !== movedColor) {
      match.deckManager.freezePiece(moveResult.to, movedColor, 1, ply, 'forbidden_square');
      delete match.deckManager.forbiddenSquares[moveResult.to];
      const dIdx = match.deckManager.activeDecrees.findIndex(
        dec => dec.id === 'forbidden_square' && dec.owner === trap.byPlayer && (!dec.targetSquare || dec.targetSquare === moveResult.to)
      );
      if (dIdx !== -1) match.deckManager.activeDecrees.splice(dIdx, 1);
      if (window.sounds) window.sounds.play('freeze');
      playCardBoardAnimation({ icon: '☠️', name: 'Чёрная Метка' }, {
        skipCastBeam: true,
        targetSquare: moveResult.to,
        affectedSquares: [moveResult.to],
        fxTheme: 'ice',
        label: '☠️ ЛОВУШКА!'
      });
      if (movedColor === match.myColor) {
        showToast(`☠️ «Чёрная Метка»: ваша фигура наступила на проклятую клетку ${moveResult.to.toUpperCase()} и заморожена!`, 4500);
      } else {
        showToast(`☠️ Ваша ловушка «Чёрная Метка» сработала: фигура соперника на ${moveResult.to.toUpperCase()} заморожена!`, 4500);
      }
    }

    // Check King's Shield immunity if pawn or knight delivered check
    if (match.game.in_check() && (moveResult.piece === 'p' || moveResult.piece === 'n')) {
      const kingColor = match.game.turn();
      if (match.deckManager.kingsShield && match.deckManager.kingsShield[kingColor] > 0) {
        match.deckManager.freezePiece(moveResult.to, movedColor, 1, ply, 'kings_shield');
        if (window.sounds) {
          window.sounds.play('curse_trigger');
          setTimeout(() => window.sounds.play('freeze'), 150);
        }
        showToast(`✨ «Аура Стойкости»: Король защищён от шаха лёгкой фигуры! Нападавший на ${moveResult.to.toUpperCase()} застыл во льду!`, 4000);
      }
    }
  }

  return { isColorKingInCheck, applyVoidTeleport, applyShadowSwap, applyCardEffect, vaporizeDoomsdayPawn, checkDecreePenalties };
}
