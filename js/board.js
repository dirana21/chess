// Interactive Chess Board renderer with Drag & Drop, Touch support, and animations
class ChessBoardUI {
  constructor(containerEl, options = {}) {
    this.container = containerEl;
    this.options = Object.assign({
      orientation: 'w', // 'w' or 'b'
      interactive: true,
      onMove: null, // callback(from, to, promotion)
      deckManager: null, // reference to CardDeckManager
      onSquareTargeted: null, // callback(square) for card targeting
      getActiveTurnColor: null // optional () => 'w'|'b'
    }, options);

    this.game = null; // instance of Chess
    this.deckManager = this.options.deckManager;
    this.targetingMode = null; // 'empty_square', 'enemy_piece', etc.
    this.orientation = this.options.orientation;
    this.selectedSquare = null;
    this.legalMoves = [];
    this.lastMove = null;
    this.pendingPromotion = null;
    this._lastPointerTapAt = 0;
    this._lastPointerTapSquare = null;

    // Drag state
    this.draggedPieceEl = null;
    this.dragOriginSquare = null;

    this.initDOM();
  }

  setGame(game) {
    this.game = game;
    this.selectedSquare = null;
    this.legalMoves = [];
    this.lastMove = null;
    this.render();
  }

  setOrientation(color) {
    this.orientation = color === 'b' ? 'b' : 'w';
    this.render();
  }

  flip() {
    this.setOrientation(this.orientation === 'w' ? 'b' : 'w');
  }

  initDOM() {
    this.container.innerHTML = `
      <div class="chess-board-wrapper">
        <div class="chess-board" id="board-grid"></div>
        <div class="board-fx-layer" id="board-fx-layer"></div>
        <div class="promotion-modal hidden" id="promotion-modal">
          <div class="promotion-dialog">
            <div class="promotion-title">Выберите фигуру</div>
            <div class="promotion-choices" id="promotion-choices"></div>
          </div>
        </div>
      </div>
    `;

    this.boardGrid = this.container.querySelector('#board-grid');
    this.fxLayer = this.container.querySelector('#board-fx-layer');
    this.promotionModal = this.container.querySelector('#promotion-modal');
    this.promotionChoices = this.container.querySelector('#promotion-choices');

    this.render();
  }

  render() {
    if (!this.boardGrid) return;
    this.boardGrid.innerHTML = '';

    const ranks = this.orientation === 'w' ? [8,7,6,5,4,3,2,1] : [1,2,3,4,5,6,7,8];
    const files = this.orientation === 'w' ? ['a','b','c','d','e','f','g','h'] : ['h','g','f','e','d','c','b','a'];

    const boardState = this.game ? this.game.board() : null;
    const inCheck = this.game ? this.game.in_check() : false;
    const turn = this.game ? this.game.turn() : 'w';

    for (let r = 0; r < 8; r++) {
      const rankNum = ranks[r];
      for (let f = 0; f < 8; f++) {
        const fileChar = files[f];
        const square = fileChar + rankNum;
        const isLight = (files.indexOf(fileChar) + rankNum) % 2 !== 0;

        const sqEl = document.createElement('div');
        sqEl.className = `square ${isLight ? 'light' : 'dark'}`;
        sqEl.dataset.square = square;

        // Rank / File notation coordinates on edge squares
        if (f === 0) {
          const rankLabel = document.createElement('span');
          rankLabel.className = 'coord rank-coord';
          rankLabel.textContent = rankNum;
          sqEl.appendChild(rankLabel);
        }
        if (r === 7) {
          const fileLabel = document.createElement('span');
          fileLabel.className = 'coord file-coord';
          fileLabel.textContent = fileChar;
          sqEl.appendChild(fileLabel);
        }

        // Highlight last move
        if (this.lastMove && (this.lastMove.from === square || this.lastMove.to === square)) {
          sqEl.classList.add('last-move');
        }

        // Highlight selected
        if (this.selectedSquare === square) {
          sqEl.classList.add('selected');
        }

        // Check highlight on king
        if (inCheck && this.game) {
          const pieceOnSq = this.getPieceAt(square);
          if (pieceOnSq && pieceOnSq.type === 'k' && pieceOnSq.color === turn) {
            sqEl.classList.add('in-check');
          }
        }

        // --- Card Effects Overlays ---
        if (this.deckManager) {
          // Frozen piece
          if (this.deckManager.isPieceFrozen(square)) {
            sqEl.classList.add('frozen-square');
            const iceOverlay = document.createElement('div');
            iceOverlay.className = 'ice-overlay';
            iceOverlay.innerHTML = '❄️';
            sqEl.appendChild(iceOverlay);
          }

          // Forbidden square
          if (this.deckManager.forbiddenSquares[square]) {
            sqEl.classList.add('forbidden-square');
            const skullOverlay = document.createElement('div');
            skullOverlay.className = 'forbidden-overlay';
            skullOverlay.innerHTML = '☠️';
            sqEl.appendChild(skullOverlay);
          }

          // Smoke screen
          if (this.deckManager.smokeArea && this.deckManager.smokeArea.squares.includes(square)) {
            sqEl.classList.add('smoke-square');
          }

          // Divine Shield
          if (this.deckManager.hasDivineShield && this.deckManager.hasDivineShield(square)) {
            sqEl.classList.add('divine-shield-square');
            const shieldOverlay = document.createElement('div');
            shieldOverlay.className = 'divine-shield-overlay';
            shieldOverlay.innerHTML = '🛡️';
            sqEl.appendChild(shieldOverlay);
          }

          // Iron Guard
          if (this.deckManager.isIronGuarded && this.deckManager.isIronGuarded(square)) {
            sqEl.classList.add('iron-guard-square');
            const ironOverlay = document.createElement('div');
            ironOverlay.className = 'iron-guard-overlay';
            ironOverlay.innerHTML = '⚙️';
            sqEl.appendChild(ironOverlay);
          }

          // Fire Trail
          if (this.deckManager.hasFireTrail && this.deckManager.hasFireTrail(square)) {
            sqEl.classList.add('fire-trail-square');
            const fireOverlay = document.createElement('div');
            fireOverlay.className = 'fire-trail-overlay';
            fireOverlay.innerHTML = '🔥';
            sqEl.appendChild(fireOverlay);
          }

          // Deadly Poison
          if (this.deckManager.hasDeadlyPoison && this.deckManager.hasDeadlyPoison(square)) {
            sqEl.classList.add('poison-square');
            const poisonOverlay = document.createElement('div');
            poisonOverlay.className = 'poison-overlay';
            poisonOverlay.innerHTML = '🧪';
            sqEl.appendChild(poisonOverlay);
          }

          // Frostmourne Enchantment
          if (this.deckManager.hasFrostmourne && this.deckManager.hasFrostmourne(square)) {
            sqEl.classList.add('frostmourne-square');
            const fmOverlay = document.createElement('div');
            fmOverlay.className = 'frostmourne-overlay';
            fmOverlay.innerHTML = '🗡️';
            sqEl.appendChild(fmOverlay);
          }

          // Polymorphed Frog Badge
          if (this.deckManager.polymorphedPieces && this.deckManager.polymorphedPieces[square]) {
            sqEl.classList.add('polymorph-square');
            const polyOverlay = document.createElement('div');
            polyOverlay.className = 'polymorph-overlay';
            polyOverlay.innerHTML = '🐸';
            sqEl.appendChild(polyOverlay);
          }
        }

        // Render piece
        const piece = this.getPieceAt(square);
        if (piece) {
          const pieceEl = document.createElement('div');
          pieceEl.className = `piece ${piece.color === 'w' ? 'white-piece' : 'black-piece'}`;
          
          // Check if piece is under active decree
          if (this.deckManager && this.deckManager.activeDecrees.some(d => d.penaltyTarget === piece.type && d.owner !== piece.color)) {
            pieceEl.classList.add('cursed-piece');
          }

          // Check if King has King's Shield active
          if (this.deckManager && this.deckManager.kingsShield && this.deckManager.kingsShield[piece.color] > 0 && piece.type === 'k') {
            sqEl.classList.add('king-shielded-square');
          }

          pieceEl.innerHTML = getPieceSvg(piece.type, piece.color);
          pieceEl.dataset.square = square;

          // Drag & Touch support (only if not frozen)
          const isFrozen = this.deckManager && this.deckManager.isPieceFrozen(square);
          if (!isFrozen) {
            this._bindPieceEvents(pieceEl, square);
          } else {
            pieceEl.style.cursor = 'not-allowed';
            pieceEl.style.filter = 'drop-shadow(0 0 10px #38bdf8)';
            pieceEl.addEventListener('click', (e) => {
              e.stopPropagation();
              this.onSquareClick(square, e);
            });
          }

          sqEl.appendChild(pieceEl);
        }

        // Targeting mode highlight
        if (this.targetingMode) {
          if (this.selectedTargetSquare && this.selectedTargetSquare === square) {
            sqEl.classList.add('targeting-selected');
          } else if (this._isTargetValid(square, piece)) {
            sqEl.classList.add('targetable-square');
            if (this.targetingMode === 'my_knight') sqEl.classList.add('targetable-knight');
            else if (this.targetingMode === 'my_pawn' || this.targetingMode === 'march_pawn') sqEl.classList.add('targetable-pawn');
            else if (this.targetingMode === 'my_rook' || this.targetingMode === 'my_officer' || this.targetingMode === 'my_piece') sqEl.classList.add('targetable-knight');
            else if (this.targetingMode === 'enemy_piece' || this.targetingMode === 'enemy_pawn' || this.targetingMode === 'enemy_officer' || this.targetingMode === 'enemy_light_piece' || this.targetingMode === 'shadow_bolt_target') sqEl.classList.add('targetable-enemy');
            else if (this.targetingMode === 'empty_square' || this.targetingMode === 'rank_4_5' || this.targetingMode === 'spawn_square' || this.targetingMode === 'teleport_dest' || this.targetingMode === 'square') sqEl.classList.add('targetable-empty');
          }
        }

        // Destination dot or capture ring
        const legalMove = this.legalMoves.find(m => m.to === square);
        if (legalMove) {
          const hintEl = document.createElement('div');
          hintEl.className = piece ? 'hint-capture' : 'hint-move';
          sqEl.appendChild(hintEl);
        }

        sqEl.addEventListener('click', (e) => this.onSquareClick(square, e));
        this.boardGrid.appendChild(sqEl);
      }
    }
  }

  setTargetingMode(mode, selectedSquare = null) {
    this.targetingMode = mode;
    this.selectedTargetSquare = selectedSquare;
    this.selectedSquare = null;
    this.legalMoves = [];
    this.render();
  }

  hasValidTargets(mode, selectedSquare = null) {
    if (!this.game || !mode) return true;
    const prevMode = this.targetingMode;
    const prevSelected = this.selectedTargetSquare;
    this.targetingMode = mode;
    this.selectedTargetSquare = selectedSquare;
    let found = false;
    const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    for (let r = 1; r <= 8 && !found; r++) {
      for (let f = 0; f < 8; f++) {
        const sq = files[f] + r;
        const piece = this.getPieceAt(sq);
        if (this._isTargetValid(sq, piece)) {
          found = true;
          break;
        }
      }
    }
    this.targetingMode = prevMode;
    this.selectedTargetSquare = prevSelected;
    return found;
  }

  _isTargetValid(square, piece) {
    if (!this.targetingMode) return false;
    const turn = this.options.playerColor || (typeof this.options.getActiveTurnColor === 'function' ? this.options.getActiveTurnColor() : null) || (this.game ? this.game.turn() : 'w');
    const opponent = turn === 'w' ? 'b' : 'w';

    switch (this.targetingMode) {
      case 'my_knight':
        return piece !== null && piece.color === turn && piece.type === 'n';
      case 'my_rook':
        return piece !== null && piece.color === turn && piece.type === 'r';
      case 'my_officer':
        return piece !== null && piece.color === turn && (piece.type === 'r' || piece.type === 'b' || piece.type === 'n');
      case 'my_piece':
        return piece !== null && piece.color === turn && piece.type !== 'k';
      case 'my_pawn':
        return piece !== null && piece.color === turn && piece.type === 'p';
      case 'march_pawn': {
        if (!piece || piece.color !== turn || piece.type !== 'p') return false;
        const r = parseInt(square[1], 10);
        const fwdRank = turn === 'w' ? r + 1 : r - 1;
        if (fwdRank < 1 || fwdRank > 8) return false;
        return this.getPieceAt(square[0] + fwdRank) === null;
      }
      case 'empty_square':
        return piece === null;
      case 'enemy_piece':
        return piece !== null && piece.color === opponent && piece.type !== 'k';
      case 'shadow_bolt_target': {
        if (!piece || piece.color !== opponent || piece.type === 'k') return false;
        const r = parseInt(square[1], 10);
        const pushBackRank = opponent === 'w' ? r - 1 : r + 1;
        if (pushBackRank < 1 || pushBackRank > 8) return false;
        return this.getPieceAt(square[0] + pushBackRank) === null;
      }
      case 'rank_4_5': {
        const r = parseInt(square[1], 10);
        return r === 4 || r === 5;
      }
      case 'enemy_pawn':
        return piece !== null && piece.color === opponent && piece.type === 'p';
      case 'enemy_officer':
        return piece !== null && piece.color === opponent && ['q', 'r', 'b', 'n'].includes(piece.type);
      case 'enemy_light_piece':
        return piece !== null && piece.color === opponent && ['p', 'b', 'n'].includes(piece.type);
      case 'teleport_dest':
        return piece === null && (turn === 'w' ? parseInt(square[1], 10) <= 4 : parseInt(square[1], 10) >= 5);
      case 'square':
        return true;
      case 'spawn_square':
        if (piece !== null) return false;
        const rank = parseInt(square[1], 10);
        return turn === 'w' ? (rank === 1 || rank === 2) : (rank === 7 || rank === 8);
      default:
        return false;
    }
  }

  _filterMovesByDecrees(moves, from) {
    if (!this.deckManager || !moves) return moves;
    const piece = this.getPieceAt(from);
    if (!piece) return moves;

    return moves.filter(m => {
      // 1. Frozen piece cannot move
      if (this.deckManager.isPieceFrozen(m.from)) return false;

      // 2. Blind Bishop: cannot capture
      if (piece.type === 'b' && m.captured) {
        const isBlinded = this.deckManager.activeDecrees.some(d => d.id === 'curse_bishop' && d.owner !== piece.color);
        if (isBlinded) return false;
      }

      // 3. Heavy Queen: max 2 squares distance
      if (piece.type === 'q') {
        const isHeavy = this.deckManager.activeDecrees.some(d => d.id === 'queen_burden' && d.owner !== piece.color);
        if (isHeavy) {
          const fileDiff = Math.abs(from.charCodeAt(0) - m.to.charCodeAt(0));
          const rankDiff = Math.abs(parseInt(from[1], 10) - parseInt(m.to[1], 10));
          if (fileDiff > 2 || rankDiff > 2) return false;
        }
      }

      // 4. Smoke Screen: no captures inside smoke
      if (this.deckManager.smokeArea && m.captured) {
        if (this.deckManager.smokeArea.squares.includes(m.to)) return false;
      }

      // 5. Divine Shield: cannot capture shielded piece
      if (this.deckManager.hasDivineShield && m.captured) {
        if (this.deckManager.hasDivineShield(m.to)) return false;
      }

      return true;
    });
  }

  getPieceAt(square) {
    if (!this.game) return null;
    const file = square.charCodeAt(0) - 97;
    const rank = 8 - parseInt(square[1], 10);
    const board = this.game.board();
    if (board && board[rank] && board[rank][file]) {
      return board[rank][file];
    }
    return null;
  }

  onSquareClick(square, event) {
    if (!this.options.interactive || !this.game || this.game.game_over()) return;
    if (this._suppressClickUntil && Date.now() < this._suppressClickUntil) return;

    // Handle Targeting Mode for Spells
    if (this.targetingMode) {
      const piece = this.getPieceAt(square);
      if (this._isTargetValid(square, piece)) {
        if (typeof this.options.onSquareTargeted === 'function') {
          this.options.onSquareTargeted(square);
        }
      }
      return;
    }

    // 1. If a piece is already selected, check destination FIRST (allows capturing frozen enemy pieces!)
    if (this.selectedSquare) {
      if (this.selectedSquare === square) {
        // Deselect
        this.selectedSquare = null;
        this.legalMoves = [];
        this.render();
        return;
      }

      const move = this.legalMoves.find(m => m.to === square);
      if (move) {
        this.attemptMove(this.selectedSquare, square);
        return;
      }
    }

    // 2. In card chess mode, prevent selecting another piece if a piece has already moved this turn
    if (this.options.hasMovedThisTurn && this.options.hasMovedThisTurn()) {
      if (window.chessApp && window.chessApp.showToast) {
        window.chessApp.showToast('Вы уже сделали ход фигурой в этом раунде. Разыграйте карты или нажмите «Завершить ход».');
      }
      return;
    }

    // 3. Check if clicked piece is frozen (cannot be moved)
    if (this.deckManager && this.deckManager.isPieceFrozen(square)) {
      if (window.sounds) window.sounds.play('freeze');
      if (window.chessApp && window.chessApp.getAllActiveEffects && window.chessApp.openEffectDetailsModal) {
        const effects = window.chessApp.getAllActiveEffects();
        const frozenEff = effects.find(e => e.id === 'frozen_' + square);
        if (frozenEff) {
          window.chessApp.openEffectDetailsModal(frozenEff, effects);
          return;
        }
      }
      return;
    }

    // 4. Check if clicked square has a trap or field effect (when no piece is selected to move)
    if (this.deckManager && this.deckManager.forbiddenSquares && this.deckManager.forbiddenSquares[square] && !this.selectedSquare) {
      if (window.chessApp && window.chessApp.getAllActiveEffects && window.chessApp.openEffectDetailsModal) {
        const effects = window.chessApp.getAllActiveEffects();
        const trapEff = effects.find(e => e.id === 'trap_' + square);
        if (trapEff) {
          window.chessApp.openEffectDetailsModal(trapEff, effects);
          return;
        }
      }
    }

    // 5. Select friendly piece
    const piece = this.getPieceAt(square);
    if (piece && piece.color === this.game.turn()) {
      // Check if user is allowed to play this color
      if (this.options.playerColor && this.options.playerColor !== piece.color) {
        return;
      }
      this.selectedSquare = square;
      this.legalMoves = this._filterMovesByDecrees(this.game.moves({ square: square, verbose: true }), square);
      this.render();
    } else {
      this.selectedSquare = null;
      this.legalMoves = [];
      this.render();
    }
  }

  attemptMove(from, to, promotion = null) {
    if (!this.game) return;

    // Check if move is pawn promotion
    const piece = this.getPieceAt(from);
    const isPawn = piece && piece.type === 'p';
    const isPromoting = isPawn && ((piece.color === 'w' && to[1] === '8') || (piece.color === 'b' && to[1] === '1'));

    if (isPromoting && !promotion) {
      this.promptPromotion(piece.color, (chosenPiece) => {
        this.attemptMove(from, to, chosenPiece);
      });
      return;
    }

    const moveData = {
      from: from,
      to: to,
      promotion: promotion || 'q'
    };

    // Check custom card restrictions
    if (this.deckManager) {
      if (this.deckManager.isPieceFrozen(from)) {
        if (window.sounds) window.sounds.play('freeze');
        this.selectedSquare = null;
        this.legalMoves = [];
        this.render();
        return;
      }
      const piece = this.getPieceAt(from);
      const targetPiece = this.getPieceAt(to);

      // 1. Blind Bishop: cannot capture
      if (piece && piece.type === 'b' && targetPiece) {
        const isBlinded = this.deckManager.activeDecrees.some(d => d.id === 'curse_bishop' && d.owner !== piece.color);
        if (isBlinded) {
          if (window.sounds) window.sounds.play('illegal');
          return;
        }
      }

      // 2. Heavy Queen: max 2 squares distance
      if (piece && piece.type === 'q') {
        const isHeavy = this.deckManager.activeDecrees.some(d => d.id === 'queen_burden' && d.owner !== piece.color);
        if (isHeavy) {
          const fileDiff = Math.abs(from.charCodeAt(0) - to.charCodeAt(0));
          const rankDiff = Math.abs(parseInt(from[1], 10) - parseInt(to[1], 10));
          if (fileDiff > 2 || rankDiff > 2) {
            if (window.sounds) window.sounds.play('illegal');
            return;
          }
        }
      }

      // 3. Smoke Screen: no captures inside smoke
      if (this.deckManager.smokeArea && targetPiece) {
        if (this.deckManager.smokeArea.squares.includes(to)) {
          if (window.sounds) window.sounds.play('illegal');
          return;
        }
      }

      // 4. Divine Shield: cannot capture shielded piece
      if (this.deckManager.hasDivineShield && targetPiece) {
        if (this.deckManager.hasDivineShield(to)) {
          if (window.sounds) window.sounds.play('illegal');
          return;
        }
      }
    }

    const result = this.game.move(moveData);
    if (result) {
      // Clear captured enemy buffs from destination square (deadlyPoisons handled in checkDecreePenalties)
      if (this.deckManager) {
        if (this.deckManager.frozenPieces && this.deckManager.frozenPieces[to]) {
          delete this.deckManager.frozenPieces[to];
        }
        if (this.deckManager.divineShields && this.deckManager.divineShields[to]) {
          delete this.deckManager.divineShields[to];
        }
        if (this.deckManager.ironGuards && this.deckManager.ironGuards[to]) {
          delete this.deckManager.ironGuards[to];
        }
        if (this.deckManager.polymorphedPieces && this.deckManager.polymorphedPieces[to]) {
          delete this.deckManager.polymorphedPieces[to];
        }
        if (this.deckManager.frostmournePieces && this.deckManager.frostmournePieces[to]) {
          delete this.deckManager.frostmournePieces[to];
        }
      }
      this.lastMove = { from, to };
      this.selectedSquare = null;
      this.legalMoves = [];
      this.render();

      if (typeof this.options.onMove === 'function') {
        this.options.onMove(result);
      }
    } else {
      if (window.sounds) window.sounds.play('illegal');
      this.selectedSquare = null;
      this.legalMoves = [];
      this.render();
    }
  }

  promptPromotion(color, callback) {
    this.promotionChoices.innerHTML = '';
    const choices = ['q', 'r', 'b', 'n'];

    choices.forEach(pType => {
      const btn = document.createElement('button');
      btn.className = 'promotion-btn';
      btn.innerHTML = getPieceSvg(pType, color);
      btn.onclick = () => {
        this.promotionModal.classList.add('hidden');
        callback(pType);
      };
      this.promotionChoices.appendChild(btn);
    });

    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'promotion-cancel-btn';
    cancelBtn.textContent = '✕ Отмена';
    cancelBtn.onclick = () => {
      this.promotionModal.classList.add('hidden');
      this.selectedSquare = null;
      this.legalMoves = [];
      this.render();
    };
    this.promotionChoices.appendChild(cancelBtn);

    this.promotionModal.classList.remove('hidden');
  }

  _bindPieceEvents(pieceEl, square) {
    let startX = 0, startY = 0;
    let isPointerDown = false;
    let hasDragged = false;
    let ghostEl = null;

    const cleanupDrag = () => {
      isPointerDown = false;
      hasDragged = false;
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      if (ghostEl) {
        ghostEl.remove();
        ghostEl = null;
      }
      const curPieceEl = this.boardGrid && this.boardGrid.querySelector(`.square[data-square="${square}"] .piece`);
      if (curPieceEl) curPieceEl.style.opacity = '1';
      pieceEl.style.opacity = '1';
    };

    const onPointerDown = (e) => {
      if (!this.options.interactive || !this.game || this.game.game_over()) return;
      if (e.button !== undefined && e.button !== 0) return;

      // In targeting mode, let native click event handle target selection cleanly (prevents double firing)
      if (this.targetingMode) return;

      // In card chess mode, let click handler show toast if already moved this turn
      if (this.options.hasMovedThisTurn && this.options.hasMovedThisTurn()) return;

      const piece = this.getPieceAt(square);
      if (!piece || piece.color !== this.game.turn()) return;
      if (this.options.playerColor && this.options.playerColor !== piece.color) return;

      // Check if piece is frozen
      if (this.deckManager && this.deckManager.isPieceFrozen(square)) return;

      isPointerDown = true;
      hasDragged = false;
      startX = e.clientX !== undefined ? e.clientX : (e.touches && e.touches[0].clientX) || 0;
      startY = e.clientY !== undefined ? e.clientY : (e.touches && e.touches[0].clientY) || 0;

      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerCancel);
    };

    const onPointerMove = (e) => {
      if (!isPointerDown) return;
      const x = e.clientX !== undefined ? e.clientX : (e.touches && e.touches[0].clientX) || 0;
      const y = e.clientY !== undefined ? e.clientY : (e.touches && e.touches[0].clientY) || 0;

      if (!hasDragged) {
        if (Math.hypot(x - startX, y - startY) < 6) return;
        hasDragged = true;

        // Highlight legal moves cleanly once drag threshold is exceeded
        this.selectedSquare = square;
        this.legalMoves = this._filterMovesByDecrees(this.game.moves({ square: square, verbose: true }), square);
        const piece = this.getPieceAt(square);
        this.render();

        const livePieceEl = this.boardGrid && this.boardGrid.querySelector(`.square[data-square="${square}"] .piece`);
        if (livePieceEl) livePieceEl.style.opacity = '0.3';

        ghostEl = document.createElement('div');
        ghostEl.className = 'piece dragging-ghost';
        if (piece) ghostEl.innerHTML = getPieceSvg(piece.type, piece.color);
        document.body.appendChild(ghostEl);
      }

      if (ghostEl) {
        this._positionGhost(ghostEl, x, y);
      }
    };

    const onPointerUp = (e) => {
      if (!isPointerDown) return;
      const dragged = hasDragged;
      const x = e.clientX !== undefined ? e.clientX : ((e.changedTouches && e.changedTouches[0].clientX) || 0);
      const y = e.clientY !== undefined ? e.clientY : ((e.changedTouches && e.changedTouches[0].clientY) || 0);
      cleanupDrag();

      if (!dragged) {
        // Pure tap: let the upcoming click event on square select/move cleanly
        return;
      }

      this._suppressClickUntil = Date.now() + 350;

      // Find drop square
      const dropEl = document.elementFromPoint(x, y);
      const sqTarget = dropEl ? dropEl.closest('.square') : null;
      if (sqTarget && sqTarget.dataset.square) {
        const targetSquare = sqTarget.dataset.square;
        if (targetSquare !== square) {
          const isLegal = this.legalMoves.find(m => m.to === targetSquare);
          if (isLegal) {
            this.attemptMove(square, targetSquare);
            return;
          }
        }
      }
    };

    const onPointerCancel = () => {
      cleanupDrag();
    };

    pieceEl.addEventListener('pointerdown', onPointerDown);
  }

  _positionGhost(el, x, y) {
    const size = 50;
    el.style.position = 'fixed';
    el.style.left = (x - size / 2) + 'px';
    el.style.top = (y - size / 2) + 'px';
    el.style.width = size + 'px';
    el.style.height = size + 'px';
    el.style.pointerEvents = 'none';
    el.style.zIndex = '99999';
  }
}

window.ChessBoardUI = ChessBoardUI;
