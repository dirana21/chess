function createCardHistory({ match }) {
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


  // --- Left Card Play History Engine ---
  function recordCardHistory(card, casterColor, targetSquare) {
    if (match.gameVariant !== 'cards') return;
    const isPlayer = casterColor === match.myColor;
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
    if (match.gameVariant !== 'cards') {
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

  return { cardHistorySidebar, cardPlayHistory, recordCardHistory, renderCardHistory, hideCardHistoryTooltip };
}
