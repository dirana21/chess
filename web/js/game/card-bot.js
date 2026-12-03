function createCardBot({ match, applyCardEffect, applyShadowSwap }) {
  function botAttemptCardPlay() {
    if (!match.botDeckManager || match.botDeckManager.hand.length === 0 || match.game.game_over()) return;
    if (Math.random() > 0.45) return;

    const botColor = match.opponentColor;
    const botMana = botColor === 'w' ? match.manaWhite : match.manaBlack;

    // Filter cards the bot can afford with current mana
    const affordableCards = match.botDeckManager.hand.filter(c => (c.manaCost || 1) <= botMana.current);
    if (affordableCards.length === 0) return;

    const card = affordableCards[Math.floor(Math.random() * affordableCards.length)];
    if (!card) return;

    const humanColor = match.myColor;

    if (card.type === 'decree') {
      if (card.id === 'forbidden_square') {
        const targetSquares = ['d4', 'e4', 'd5', 'e5', 'c5', 'f5', 'd3', 'e3'];
        const emptySq = targetSquares.find(sq => !match.game.get(sq) && !match.deckManager.forbiddenSquares[sq]);
        if (emptySq) {
          match.botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, emptySq, true);
        }
      } else {
        match.botDeckManager.removeCard(card.instanceId);
        applyCardEffect(card, null, true);
      }
      return;
    }

    // Spells
    switch (card.id) {
      case 'freeze_piece': {
        const b = match.game.board();
        let targetSq = null;
        let bestValue = -1;
        const valMap = { q: 9, r: 5, b: 3, n: 3, p: 1 };
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            const p = b[r][c];
            if (p && p.color === humanColor && p.type !== 'k') {
              const sq = String.fromCharCode(97 + c) + (8 - r);
              if (!match.deckManager.isPieceFrozen(sq) && valMap[p.type] > bestValue) {
                bestValue = valMap[p.type];
                targetSq = sq;
              }
            }
          }
        }
        if (targetSq) {
          match.botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, targetSq, true);
        }
        break;
      }

      case 'shadow_swap': {
        const b = match.game.board();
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
          match.botDeckManager.removeCard(card.instanceId);
          applyShadowSwap(kSq, pSq, true, card);
        }
        break;
      }

      case 'smoke_screen': {
        const smokeCenters = ['d4', 'e4', 'd5', 'e5', 'c4'];
        const chosen = smokeCenters[Math.floor(Math.random() * smokeCenters.length)];
        match.botDeckManager.removeCard(card.instanceId);
        applyCardEffect(card, chosen, true);
        break;
      }

      case 'reinforcements': {
        const ranks = botColor === 'b' ? [8, 7] : [1, 2];
        let spawnSq = null;
        for (const r of ranks) {
          for (let c = 0; c < 8; c++) {
            const sq = String.fromCharCode(97 + c) + r;
            if (!match.game.get(sq)) {
              spawnSq = sq;
              break;
            }
          }
          if (spawnSq) break;
        }
        if (spawnSq) {
          match.botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, spawnSq, true);
        }
        break;
      }

      case 'infantry_march': {
        const b = match.game.board();
        let pawnToMarch = null;
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            const p = b[r][c];
            if (p && p.color === botColor && p.type === 'p') {
              const sq = String.fromCharCode(97 + c) + (8 - r);
              const forwardRank = botColor === 'w' ? (8 - r) + 1 : (8 - r) - 1;
              if (forwardRank >= 1 && forwardRank <= 8) {
                const fwdSq = String.fromCharCode(97 + c) + forwardRank;
                if (!match.game.get(fwdSq)) {
                  pawnToMarch = sq;
                  break;
                }
              }
            }
          }
          if (pawnToMarch) break;
        }
        if (pawnToMarch) {
          match.botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, pawnToMarch, true);
        }
        break;
      }

      case 'alchemist_gold': {
        match.botDeckManager.removeCard(card.instanceId);
        match.botDeckManager.drawCard();
        match.botDeckManager.drawCard();
        applyCardEffect(card, null, true);
        break;
      }

      case 'divine_shield':
      case 'iron_guard': {
        const b = match.game.board();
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
          match.botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, targetSq, true);
        }
        break;
      }

      case 'polymorph': {
        const b = match.game.board();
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
          match.botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, targetSq, true);
        }
        break;
      }

      case 'meteor_strike': {
        const b = match.game.board();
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
          match.botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, targetSq, true);
        }
        break;
      }

      case 'blessing_kings':
      case 'deadly_poison': {
        const b = match.game.board();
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
          match.botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, pawnSq, true);
        }
        break;
      }

      case 'confusion_step': {
        const b = match.game.board();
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
          match.botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, targetSq, true);
        }
        break;
      }

      case 'resurrection': {
        const backRank = botColor === 'b' ? 8 : 1;
        let emptySq = null;
        for (let c = 0; c < 8; c++) {
          const sq = String.fromCharCode(97 + c) + backRank;
          if (!match.game.get(sq)) {
            emptySq = sq;
            break;
          }
        }
        if (emptySq) {
          match.botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, emptySq, true);
        }
        break;
      }

      case 'frostmourne': {
        const b = match.game.board();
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
          match.botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, targetSq, true);
        }
        break;
      }

      case 'chain_lightning': {
        const b = match.game.board();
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
          match.botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, targetSq, true);
        }
        break;
      }

      case 'shadow_bolt': {
        const b = match.game.board();
        let targetSq = null;
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            const p = b[r][c];
            if (p && p.color === humanColor && p.type !== 'k') {
              const rank = 8 - r;
              const backRank = humanColor === 'w' ? rank - 1 : rank + 1;
              if (backRank >= 1 && backRank <= 8) {
                const backSq = String.fromCharCode(97 + c) + backRank;
                if (!match.game.get(backSq)) {
                  targetSq = String.fromCharCode(97 + c) + rank;
                  break;
                }
              }
            }
          }
          if (targetSq) break;
        }
        if (targetSq) {
          match.botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, targetSq, true);
        }
        break;
      }

      case 'arrow_volley': {
        let countR4 = 0, countR5 = 0;
        const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
        files.forEach(f => {
          const p4 = match.game.get(f + '4');
          if (p4 && p4.color === humanColor && p4.type === 'p') countR4++;
          const p5 = match.game.get(f + '5');
          if (p5 && p5.color === humanColor && p5.type === 'p') countR5++;
        });
        const targetSq = countR5 > countR4 ? 'e5' : (countR4 > 0 ? 'e4' : null);
        if (targetSq) {
          match.botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, targetSq, true);
        }
        break;
      }

      case 'healing_prayer': {
        match.botDeckManager.removeCard(card.instanceId);
        applyCardEffect(card, null, true);
        break;
      }

      case 'coronation': {
        const b = match.game.board();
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
          match.botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, targetSq, true);
        }
        break;
      }

      case 'kings_gambit': {
        const b = match.game.board();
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
          match.botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, targetSq, true);
        }
        break;
      }

      case 'fire_trail': {
        const candidates = ['d4', 'e4', 'd5', 'e5', 'c5', 'f5', 'c4', 'f4'];
        const emptySq = candidates.find(sq => !match.game.get(sq) && !match.deckManager.hasFireTrail(sq));
        if (emptySq) {
          match.botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, emptySq, true);
        }
        break;
      }

      default: {
        if (!card.requiresTarget) {
          match.botDeckManager.removeCard(card.instanceId);
          applyCardEffect(card, null, true);
        }
        break;
      }
    }
  }

  return { botAttemptCardPlay };
}
