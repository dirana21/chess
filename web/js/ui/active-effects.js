function createActiveEffects({ match, activeDecreesList }) {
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
    if (!match.deckManager || match.gameVariant !== 'cards') return [];
    const list = [];

    // 1. Decrees & Curses (Perspective-Tailored)
    if (match.deckManager.activeDecrees && match.deckManager.activeDecrees.length > 0) {
      match.deckManager.activeDecrees.forEach(d => {
        if (!d || d.duration <= 0 || d.state === 'EXPIRED') return;
        const isEnemy = d.owner !== match.myColor;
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
    if (match.deckManager.frozenPieces) {
      for (const sq in match.deckManager.frozenPieces) {
        const fp = match.deckManager.frozenPieces[sq];
        const pieceOnSq = match.boardUI ? match.boardUI.getPieceAt(sq) : null;
        const isMyPiece = pieceOnSq ? pieceOnSq.color === match.myColor : fp.color === match.myColor;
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
    if (match.deckManager.forbiddenSquares) {
      for (const sq in match.deckManager.forbiddenSquares) {
        const fs = match.deckManager.forbiddenSquares[sq];
        const isMyTrap = fs.byPlayer === match.myColor;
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
    if (match.deckManager.smokeArea && match.deckManager.smokeArea.turns > 0) {
      const sa = match.deckManager.smokeArea;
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
    if (match.deckManager.kingsShield) {
      ['w', 'b'].forEach(col => {
        if (match.deckManager.kingsShield[col] > 0) {
          const isMyShield = col === match.myColor;
          const kData = match.deckManager.kingsShieldData ? match.deckManager.kingsShieldData[col] : null;
          const stateBadge = (kData && kData.state === 'APPLIED') ? '✨ Только наложен' : ((kData && kData.state === 'TICKING') ? '⏳ Тикает' : '🟢 Есть эффект');
          list.push({
            id: 'shield_' + col,
            name: isMyShield ? 'Аура Стойкости Короля' : 'Вражеский Щит Короля',
            icon: '🛡️',
            category: isMyShield ? 'my_buff' : 'enemy_buff',
            badgeText: isMyShield ? '🛡️ ВАШ БАФФ' : '🛡️ БАФФ СОПЕРНИКА',
            owner: col,
            turns: match.deckManager.kingsShield[col],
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
    if (match.deckManager.fireTrails) {
      for (const sq in match.deckManager.fireTrails) {
        const ft = match.deckManager.fireTrails[sq];
        const isMyFire = ft.color === match.myColor;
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
    if (match.deckManager.divineShields) {
      for (const sq in match.deckManager.divineShields) {
        const ds = match.deckManager.divineShields[sq];
        if (!ds || ds.turns <= 0) continue;
        const isMy = ds.color === match.myColor;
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

    if (match.deckManager.ironGuards) {
      for (const sq in match.deckManager.ironGuards) {
        const ig = match.deckManager.ironGuards[sq];
        if (!ig || ig.turns <= 0) continue;
        const isMy = ig.color === match.myColor;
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

    if (match.deckManager.deadlyPoisons) {
      for (const sq in match.deckManager.deadlyPoisons) {
        const dp = match.deckManager.deadlyPoisons[sq];
        if (!dp || dp.turns <= 0) continue;
        const isMy = dp.color === match.myColor;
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

    if (match.deckManager.frostmournePieces) {
      for (const sq in match.deckManager.frostmournePieces) {
        const fm = match.deckManager.frostmournePieces[sq];
        if (!fm || fm.turns <= 0) continue;
        const isMy = fm.color === match.myColor;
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

    if (match.deckManager.polymorphedPieces) {
      for (const sq in match.deckManager.polymorphedPieces) {
        const pm = match.deckManager.polymorphedPieces[sq];
        if (!pm || pm.turns <= 0) continue;
        const isMy = pm.color === match.myColor;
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
    if (match.gameVariant !== 'cards') {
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

  return { getAllActiveEffects, openEffectDetailsModal, closeEffectDetailsModal, renderActiveDecrees };
}
