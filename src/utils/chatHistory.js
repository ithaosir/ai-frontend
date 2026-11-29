const STORAGE_KEY = "lingxi-chat-history";

export function readChatHistory() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];

    const history = JSON.parse(stored);
    return Array.isArray(history)
      ? history.filter(
          (item) =>
            item &&
            typeof item.id === "string" &&
            typeof item.title === "string" &&
            Array.isArray(item.messages),
        )
      : [];
  } catch (error) {
    console.error("读取聊天历史失败", error);
    return [];
  }
}

export function saveChatConversation(conversation) {
  const history = readChatHistory().filter(
    (item) => item.id !== conversation.id,
  );
  history.unshift(conversation);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  return history;
}

export function deleteChatConversation(id) {
  const history = readChatHistory().filter((item) => item.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  return history;
}

export function createChatConversationId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
