(function () {
  const isNative = Boolean(window.Capacitor?.isNativePlatform?.());
  const key = 'chess_nova_adult_v1';
  let adult = !isNative;
  let settled = !isNative;
  let resolveReady;
  const ready = new Promise(resolve => { resolveReady = resolve; });

  if (isNative) {
    try {
      const saved = localStorage.getItem(key);
      settled = saved === 'true' || saved === 'false';
      adult = saved === 'true';
    } catch {}
  }

  function finish(value) {
    if (settled) return;
    adult = value;
    settled = true;
    try { localStorage.setItem(key, String(value)); } catch {}
    document.getElementById('audience-modal').classList.add('hidden');
    document.documentElement.classList.toggle('restricted-audience', !value);
    resolveReady();
  }

  if (isNative) {
    document.documentElement.classList.toggle('restricted-audience', !adult);
    if (!settled) {
      const form = document.getElementById('audience-form');
      const date = document.getElementById('audience-birthday');
      form.addEventListener('submit', event => {
        event.preventDefault();
        if (!date.value) return;
        const now = new Date();
        const [year, month, day] = date.value.split('-').map(Number);
        const birthday = new Date(year, month - 1, day);
        if (birthday > now || year < 1900) {
          date.setCustomValidity('Укажите действительную дату рождения.');
          date.reportValidity();
          return;
        }
        const cutoff = new Date(now.getFullYear() - 18, now.getMonth(), now.getDate());
        finish(birthday <= cutoff);
      });
      date.addEventListener('input', () => date.setCustomValidity(''));
      document.getElementById('audience-skip').addEventListener('click', () => finish(false));
      document.getElementById('audience-modal').classList.remove('hidden');
    }
  }
  if (settled) resolveReady();

  window.chessAudience = { ready, allowsNetworkAndStore: () => adult };
})();
