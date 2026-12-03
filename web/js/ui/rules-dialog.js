function createRules({ toggleGameMenu }) {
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

  return { openRulesModal, closeRulesModal };
}
