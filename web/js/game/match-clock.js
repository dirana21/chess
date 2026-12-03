function createMatchClock({
  match,
  timerBottomEl,
  timerTopEl,
  endGame
}) {
  // Timers
  let timerInterval = null;

  // --- Timer Engine ---
  function startTimer() {
    stopTimer();
    if (match.timeInitial <= 0) {
      updateTimerDisplay();
      return;
    }

    timerInterval = setInterval(() => {
      if (match.game.game_over()) {
        stopTimer();
        return;
      }

      const activeColor = (match.gameVariant === 'cards') ? match.currentTurnPlayer : match.game.turn();
      if (activeColor === 'w') {
        match.timerWhite = Math.max(0, match.timerWhite - 1);
        if (match.timerWhite === 0) {
          handleTimeout('w');
        }
      } else {
        match.timerBlack = Math.max(0, match.timerBlack - 1);
        if (match.timerBlack === 0) {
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
    if (seconds <= 0 && match.timeInitial <= 0) return '∞';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function updateTimerDisplay() {
    const whiteStr = formatTime(match.timerWhite);
    const blackStr = formatTime(match.timerBlack);

    const bottomTimer = match.myColor === 'w' ? match.timerWhite : match.timerBlack;
    const topTimer = match.myColor === 'w' ? match.timerBlack : match.timerWhite;

    timerBottomEl.textContent = match.myColor === 'w' ? whiteStr : blackStr;
    timerTopEl.textContent = match.myColor === 'w' ? blackStr : whiteStr;

    timerBottomEl.classList.toggle('low-time', bottomTimer > 0 && bottomTimer <= 30);
    timerTopEl.classList.toggle('low-time', topTimer > 0 && topTimer <= 30);

    const activeColor = (match.gameVariant === 'cards') ? match.currentTurnPlayer : match.game.turn();
    timerBottomEl.classList.toggle('active-turn', activeColor === match.myColor);
    timerTopEl.classList.toggle('active-turn', activeColor !== match.myColor);
  }

  function handleTimeout(lostColor) {
    stopTimer();
    const winner = lostColor === 'w' ? 'Чёрные' : 'Белые';
    endGame(`Время вышло!`, `Победа: ${winner}`);
  }

  return { startTimer, stopTimer, updateTimerDisplay, handleTimeout };
}
