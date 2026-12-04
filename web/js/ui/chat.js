function createChat({ match }) {
  // Chat & Reactions
  const chatMessagesEl = document.getElementById('chat-messages');
  const chatInput = document.getElementById('chat-input');
  const btnSendChat = document.getElementById('btn-send-chat');
  const emojiBtns = document.querySelectorAll('.emoji-btn');
  const quickReactionsOnly = Boolean(window.Capacitor?.isNativePlatform?.());
  const reactions = new Set(Array.from(emojiBtns, button => button.dataset.emoji));

  if (quickReactionsOnly) {
    document.querySelector('.chat-box .sidebar-box-header').textContent = 'Быстрые реакции';
    chatInput.closest('.chat-input-row').classList.add('hidden');
  }

  // --- Chat & Reactions ---
  function appendChatMessage(sender, text) {
    const msg = document.createElement('div');
    msg.className = `chat-msg ${sender === 'Вы' ? 'self' : 'other'}`;
    const author = document.createElement('strong');
    author.textContent = sender + ':';
    const content = document.createElement('span');
    content.textContent = text;
    msg.append(author, ' ', content);
    chatMessagesEl.appendChild(msg);
    chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
  }

  function sendChatMessage(text) {
    if (!text.trim() || (quickReactionsOnly && !reactions.has(text))) return;
    appendChatMessage('Вы', text);
    if (match.mode === 'online') {
      match.network.sendChat(text, 'Соперник');
    }
    chatInput.value = '';
  }

  btnSendChat.addEventListener('click', () => sendChatMessage(chatInput.value));
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendChatMessage(chatInput.value);
  });

  emojiBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const emoji = btn.dataset.emoji || btn.textContent;
      sendChatMessage(emoji);
    });
  });

  function receiveChatMessage(data) {
    if (!data || (quickReactionsOnly && !reactions.has(data.text))) return;
    window.sounds.play('notify');
    appendChatMessage(quickReactionsOnly ? 'Соперник' : data.sender, data.text);
  }

  return { chatMessagesEl, receiveChatMessage };
}
