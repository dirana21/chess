function createLogs({ match, showToast }) {
  // Logs Diagnostic UI Elements
  const btnOpenLogs = document.getElementById('btn-open-logs');
  const modalLogs = document.getElementById('modal-logs');
  const btnCloseLogs = document.getElementById('btn-close-logs');
  const logsBadge = document.getElementById('logs-badge');
  const logsViewer = document.getElementById('logs-viewer');
  const logConnectionStatus = document.getElementById('log-connection-status');
  const logStatusDot = document.getElementById('log-status-dot');
  const logMetaInfo = document.getElementById('log-meta-info');
  const btnCopyLogs = document.getElementById('btn-copy-logs');
  const btnClearLogs = document.getElementById('btn-clear-logs');
  const countAllLogs = document.getElementById('count-all-logs');
  const countErrorLogs = document.getElementById('count-error-logs');
  const countNetLogs = document.getElementById('count-net-logs');
  let currentLogFilter = 'all';

  function updateLogsBadge() {
    if (!window.logger || !logsBadge) return;
    const errors = window.logger.errorCount;
    if (errors > 0) {
      logsBadge.textContent = errors;
      logsBadge.classList.remove('hidden');
    } else {
      logsBadge.classList.add('hidden');
    }
    if (countAllLogs) countAllLogs.textContent = window.logger.logs.length;
    if (countErrorLogs) countErrorLogs.textContent = window.logger.errorCount + window.logger.warnCount;
    if (countNetLogs) countNetLogs.textContent = window.logger.netCount;

    const errBtn = document.querySelector('.btn-filter.filter-errors');
    if (errBtn) {
      errBtn.classList.toggle('has-errors', (window.logger.errorCount + window.logger.warnCount) > 0);
    }
  }

  function escapeHtml(str) {
    if (typeof str !== 'string') return String(str);
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderLogs() {
    if (!logsViewer || !window.logger) return;
    const logs = window.logger.getLogs(currentLogFilter);
    logsViewer.innerHTML = '';

    if (logs.length === 0) {
      logsViewer.innerHTML = '<div style="color: #64748b; text-align: center; padding: 2rem;">Записей в логе пока нет</div>';
      return;
    }

    logs.forEach(l => {
      const entryEl = document.createElement('div');
      entryEl.className = `log-entry level-${l.level}`;

      let detailsHtml = '';
      if (l.details) {
        detailsHtml = `<div class="log-details-block">${escapeHtml(JSON.stringify(l.details, null, 2))}</div>`;
      }

      entryEl.innerHTML = `
        <div class="log-header-line">
          <span class="log-time">${l.time}</span>
          <span class="log-tag">${l.category}</span>
          <span class="log-msg">${escapeHtml(l.message)}</span>
        </div>
        ${detailsHtml}
      `;
      logsViewer.appendChild(entryEl);
    });

    logsViewer.scrollTop = logsViewer.scrollHeight;

    if (logConnectionStatus && logStatusDot) {
      const isConn = match.network && match.network.isConnected();
      logStatusDot.className = `status-dot ${isConn ? 'online' : 'offline'}`;
      logConnectionStatus.textContent = isConn ? 'Статус: Подключено (WebRTC P2P)' : 'Статус: Не подключено';
    }

    if (logMetaInfo) {
      logMetaInfo.textContent = `Комната: ${match.network && match.network.roomCode ? match.network.roomCode : '—'} | Вы: ${match.myColor === 'w' ? 'Белые' : 'Чёрные'} | Режим: ${match.mode}`;
    }

    updateLogsBadge();
  }

  function openLogsModal() {
    renderLogs();
    if (modalLogs) modalLogs.classList.remove('hidden');
  }

  function closeLogsModal() {
    if (modalLogs) modalLogs.classList.add('hidden');
  }

  if (btnOpenLogs) btnOpenLogs.addEventListener('click', openLogsModal);
  if (btnCloseLogs) btnCloseLogs.addEventListener('click', closeLogsModal);

  document.querySelectorAll('.logs-filter-bar .btn-filter').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.logs-filter-bar .btn-filter').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentLogFilter = btn.dataset.filter;
      renderLogs();
    });
  });

  if (btnCopyLogs) {
    btnCopyLogs.addEventListener('click', () => {
      if (!window.logger) return;
      const meta = {
        roomCode: match.network ? match.network.roomCode : null,
        myName: match.myName,
        myColor: match.myColor,
        opponentName: match.opponentName,
        opponentColor: match.opponentColor,
        connected: match.network ? match.network.isConnected() : false,
        mode: match.mode,
        variant: match.gameVariant
      };
      const text = window.logger.exportFormattedText(meta);
      navigator.clipboard.writeText(text).then(() => {
        showToast('📋 Логи скопированы в буфер обмена!');
      }).catch(() => {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        showToast('📋 Логи скопированы!');
      });
    });
  }

  if (btnClearLogs) {
    btnClearLogs.addEventListener('click', () => {
      if (window.logger) {
        window.logger.clear();
        renderLogs();
        showToast('Логи очищены');
      }
    });
  }

  if (window.logger) {
    window.logger.onLog(() => {
      updateLogsBadge();
      if (modalLogs && !modalLogs.classList.contains('hidden')) {
        renderLogs();
      }
    });
    updateLogsBadge();
  }

  return { btnOpenLogs, modalLogs };
}
