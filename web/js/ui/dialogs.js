function createDialogs() {
  // Notifications Toast
  const toastContainer = document.getElementById('toast-container');


  const appDialogModal = document.getElementById('app-dialog-modal');
  const appDialogTitle = document.getElementById('app-dialog-title');
  const appDialogMessage = document.getElementById('app-dialog-message');
  const appDialogInput = document.getElementById('app-dialog-input');
  const appDialogCancel = document.getElementById('app-dialog-cancel');
  const appDialogOk = document.getElementById('app-dialog-ok');

  function showAppConfirm(title, message, okText = 'Да', danger = false) {
    if (!appDialogModal || !appDialogTitle || !appDialogMessage || !appDialogOk || !appDialogCancel) {
      return Promise.resolve(window.confirm(message || title));
    }
    return new Promise((resolve) => {
      appDialogTitle.textContent = title || 'Подтверждение';
      appDialogMessage.textContent = message || '';
      appDialogMessage.classList.toggle('hidden', !message);
      if (appDialogInput) appDialogInput.classList.add('hidden');
      appDialogOk.textContent = okText;
      appDialogOk.className = danger ? 'btn btn-danger-confirm' : 'btn btn-primary';
      appDialogCancel.classList.remove('hidden');

      const cleanup = (result) => {
        appDialogModal.classList.add('hidden');
        appDialogOk.onclick = null;
        appDialogCancel.onclick = null;
        appDialogModal.onclick = null;
        resolve(result);
      };
      appDialogOk.onclick = () => cleanup(true);
      appDialogCancel.onclick = () => cleanup(false);
      appDialogModal.onclick = (e) => { if (e.target === appDialogModal) cleanup(false); };
      appDialogModal.classList.remove('hidden');
    });
  }

  function showAppPrompt(title, defaultValue = '', okText = 'Сохранить') {
    if (!appDialogModal || !appDialogTitle || !appDialogInput || !appDialogOk || !appDialogCancel) {
      return Promise.resolve(window.prompt(title, defaultValue));
    }
    return new Promise((resolve) => {
      appDialogTitle.textContent = title || 'Введите значение';
      appDialogMessage.classList.add('hidden');
      appDialogInput.classList.remove('hidden');
      appDialogInput.value = defaultValue || '';
      appDialogOk.textContent = okText;
      appDialogOk.className = 'btn btn-primary';
      appDialogCancel.classList.remove('hidden');

      const cleanup = (val) => {
        appDialogModal.classList.add('hidden');
        appDialogOk.onclick = null;
        appDialogCancel.onclick = null;
        appDialogInput.onkeydown = null;
        appDialogModal.onclick = null;
        resolve(val);
      };
      appDialogOk.onclick = () => cleanup(appDialogInput.value);
      appDialogCancel.onclick = () => cleanup(null);
      appDialogInput.onkeydown = (e) => {
        if (e.key === 'Enter') cleanup(appDialogInput.value);
        if (e.key === 'Escape') cleanup(null);
      };
      appDialogModal.onclick = (e) => { if (e.target === appDialogModal) cleanup(null); };
      appDialogModal.classList.remove('hidden');
      setTimeout(() => { appDialogInput.focus(); appDialogInput.select(); }, 50);
    });
  }

  function showToast(message, duration = 3000) {
    while (toastContainer && toastContainer.children.length >= 3) {
      toastContainer.firstElementChild.remove();
    }
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  return { showAppConfirm, showAppPrompt, showToast };
}
