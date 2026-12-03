function createEffectsAnimation({ match }) {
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
    if (!match.game) return [];
    const squares = [];
    const b = match.game.board();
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
    const orientedBlack = match.boardUI && match.boardUI.orientation === 'b';
    const col = orientedBlack ? (7 - fIdx) : fIdx;
    const row = orientedBlack ? rIdx : (7 - rIdx);
    return {
      x: (col + 0.5) * 12.5,
      y: (row + 0.5) * 12.5
    };
  }

  function playCardBoardAnimation(card, animOpts = {}) {
    if (!match.boardUI || !match.boardUI.fxLayer || !card) return;
    const fxLayer = match.boardUI.fxLayer;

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

  return { showCardPlayCinematic, findPieceSquares, playCardBoardAnimation };
}
