<template>
  <div class="chat-shell">
    <aside class="sidebar">
      <a class="brand" href="/" aria-label="上井旅程 AI 首页">
        <span class="brand-mark"><span></span><span></span><span></span></span>
        <span class="brand-name">旅程<span>AI</span></span>
      </a>
      <button class="new-chat-button" type="button" @click="startNewChat">
        <span class="plus-icon">＋</span>
        <span>开启新对话</span>
      </button>
      <div class="history-section">
        <div class="section-label">最近对话</div>
        <div class="history-list">
          <div
            v-for="(item, index) in historyItems"
            :key="item.id"
            class="history-entry"
          >
            <button
              class="history-item"
              :class="{ 'history-item--active': activeHistory === index }"
              type="button"
              @click="openHistory(item)"
            >
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4.5 4.5h11v8h-6l-3.5 3v-3h-1.5z" />
              </svg>
              <span>{{ item.title }}</span>
            </button>
            <button
              class="history-delete-button"
              type="button"
              :aria-label="`删除对话：${item.title}`"
              title="删除对话"
              @click.stop="removeHistoryItem(item)"
            >
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4 6h12M8 6V4h4v2m2 0-.7 10H6.7L6 6m3 3v4m2-4v4" />
              </svg>
            </button>
          </div>
          <p v-if="!historyItems.length" class="history-empty">
            还没有对话记录
          </p>
        </div>
      </div>
      <div class="sidebar-bottom">
        <!-- <div class="upgrade-card">
          <div class="upgrade-sparkle">✦</div>
          <div>
            <strong>让灵感自由生长</strong>
            <p>探索 AI 的更多可能</p>
          </div>
          <span class="upgrade-arrow">↗</span>
        </div> -->
        <button class="profile-button" type="button">
          <span class="avatar avatar--profile">严</span>
          <span class="profile-copy"
            ><strong>严同学</strong><small>免费账户</small></span
          >
          <span class="profile-more">···</span>
        </button>
      </div>
    </aside>

    <main class="chat-main">
      <header class="topbar">
        <div class="mobile-brand">
          <span class="brand-mark"
            ><span></span><span></span><span></span
          ></span>
          旅程 AI
        </div>
        <div class="conversation-name">
          <span>{{ conversationTitle }}</span>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="m4 6 4 4 4-4" />
          </svg>
        </div>
        <div class="topbar-actions">
          <button
            class="share-button"
            type="button"
            @click="
              copyMessage(
                messages.map((message) => message.content).join('\n\n'),
              )
            "
            :disabled="!messages.length"
          >
            <!-- <span>分享对话</span> -->
          </button>
          <button
            class="more-button"
            type="button"
            aria-label="返回首页"
            title="返回首页"
            @click="router.push('/')"
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path
                d="M3.5 8.6 10 3.2l6.5 5.4V16a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z"
              />
              <path d="M8.2 17v-4.4h3.6V17" />
            </svg>
          </button>
        </div>
      </header>

      <section v-if="messages.length === 0" class="welcome-view">
        <div class="welcome-content">
          <div class="welcome-mark">
            <span class="welcome-orbit welcome-orbit--one"></span>
            <span class="welcome-orbit welcome-orbit--two"></span>
            <span class="welcome-core">✳</span>
            <span class="welcome-dot"></span>
          </div>
          <div class="eyebrow"><span></span> 你的 AI 灵感搭子</div>
          <h1>嗨，今天有什么<br class="mobile-break" />新想法？</h1>
          <p class="welcome-subtitle">
            我是哥哥，很高兴遇见你。无论是灵感、问题，<br
              class="desktop-break"
            />还是一个小小的好奇心，我们都可以聊聊。
          </p>

          <div class="prompt-grid">
            <button
              v-for="idea in promptIdeas"
              :key="idea.title"
              class="prompt-card"
              type="button"
              @click="sendMessage(idea.description)"
            >
              <span class="prompt-icon" :class="`prompt-icon--${idea.tone}`">{{
                idea.icon
              }}</span>
              <span class="prompt-copy"
                ><strong>{{ idea.title }}</strong
                ><small>{{ idea.description }}</small></span
              >
              <span class="prompt-arrow">↗</span>
            </button>
          </div>

          <div class="suggestion-caption">
            <span></span> 从一个灵感开始 <span></span>
          </div>
        </div>
      </section>

      <section v-else ref="messageList" class="message-view">
        <div class="messages">
          <article
            v-for="(message, index) in messages"
            :key="`${index}-${message.role}`"
            class="message-row"
            :class="`message-row--${message.role}`"
          >
            <div
              v-if="message.role === 'assistant'"
              class="avatar assistant-avatar"
            >
              <span class="brand-mark"
                ><span></span><span></span><span></span
              ></span>
            </div>
            <div class="message-content">
              <div class="message-author">
                {{ message.role === "assistant" ? "旅程AI" : "你" }}
              </div>
              <div v-if="message.content" class="message-bubble">
                {{ message.content }}
              </div>
              <div
                v-if="message.attachments?.length"
                class="message-attachments"
              >
                <span
                  v-for="file in message.attachments"
                  :key="file.filename"
                  class="message-attachment"
                >
                  <span aria-hidden="true">⌁</span>
                  {{ file.original_name || file.filename }}
                </span>
              </div>
              <div
                v-if="
                  message.role === 'assistant' && isThinking && !message.content
                "
                class="typing-indicator"
              >
                <i></i><i></i><i></i>
              </div>
              <div
                v-if="message.role === 'assistant' && message.content"
                class="message-tools"
              >
                <button
                  type="button"
                  aria-label="复制回答"
                  @click="copyMessage(message.content)"
                >
                  <svg viewBox="0 0 18 18" aria-hidden="true">
                    <rect x="6" y="5" width="8" height="10" rx="1.5" />
                    <path d="M11 3H4.5A1.5 1.5 0 0 0 3 4.5V12" />
                  </svg>
                </button>
                <button type="button" aria-label="赞同">♡</button>
                <button type="button" aria-label="不喜欢">⌁</button>
              </div>
            </div>
            <div v-if="message.role === 'user'" class="avatar user-avatar">
              严
            </div>
          </article>
        </div>
      </section>

      <footer class="composer-area">
        <div class="composer">
          <textarea
            ref="composerInput"
            v-model="draft"
            rows="1"
            aria-label="发送消息"
            placeholder="发消息，开启一场有趣的对话..."
            @keydown="onComposerKeydown"
          ></textarea>
          <div
            v-if="attachments.length || isUploadingAttachment"
            class="attachment-list"
          >
            <span v-if="isUploadingAttachment" class="upload-status">
              正在上传…
            </span>
            <span
              v-for="(file, index) in attachments"
              :key="file.filename"
              class="attachment-chip"
            >
              <span class="attachment-name" :title="file.original_name">
                {{ file.original_name }}
              </span>
              <button
                type="button"
                :aria-label="`移除附件 ${file.original_name}`"
                @click="removeAttachment(index)"
              >
                ×
              </button>
            </span>
          </div>
          <div class="composer-toolbar">
            <div class="composer-tools">
              <button
                class="tool-button"
                type="button"
                aria-label="添加附件"
                :disabled="isUploadingAttachment || isThinking"
                @click="fileInput?.click()"
              >
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path
                    d="m7.5 10.5 4.9-4.9a2.1 2.1 0 0 1 3 3l-6.7 6.7a3.2 3.2 0 0 1-4.5-4.5l6.5-6.5"
                  />
                </svg>
              </button>
              <input
                ref="fileInput"
                class="file-input"
                type="file"
                accept="image/*,.pdf,.txt,.doc,.docx"
                :disabled="isUploadingAttachment || isThinking"
                @change="onFileChange"
              />
              <button
                class="mode-button"
                :class="{ 'mode-button--active': isDeepThinkingMode }"
                type="button"
                :aria-pressed="isDeepThinkingMode"
                @click="isDeepThinkingMode = !isDeepThinkingMode"
              >
                <span class="mode-sparkle">✳</span> 深度思考
                <span class="mode-chevron">⌄</span>
              </button>
            </div>
            <div class="composer-submit">
              <span class="enter-hint">Enter 发送 · Shift + Enter 换行</span>
              <button
                v-if="isThinking"
                class="stop-button"
                type="button"
                aria-label="停止生成"
                title="停止生成"
                @click="stopGeneration"
              >
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <rect x="6.5" y="6.5" width="7" height="7" rx="1.5" />
                </svg>
              </button>
              <button
                v-else
                class="send-button"
                :class="{ 'send-button--ready': canSend }"
                type="button"
                aria-label="发送消息"
                :disabled="!canSend"
                @click="sendMessage()"
              >
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M10 15V5m0 0L5.5 9.5M10 5l4.5 4.5" />
                </svg>
              </button>
            </div>
          </div>
        </div>
        <p class="disclaimer">
          小哥哥也可能会犯错，请核实重要信息。<span
            >你的每个想法都值得认真对待。</span
          >
        </p>
      </footer>
    </main>
  </div>
</template>
<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from "vue";
import { useRouter } from "vue-router";
import { showConfirmDialog, showToast } from "vant";
import { sendChatStream, uploadChatFile } from "../api/chat";
import {
  createChatConversationId,
  deleteChatConversation,
  readChatHistory,
  saveChatConversation,
} from "../utils/chatHistory";
const router = useRouter();
const promptIdeas = [
  {
    icon: "✳",
    title: "灵感创作",
    description: "写一篇有趣的周末旅行攻略",
    tone: "peach",
  },
  {
    icon: "⌘",
    title: "学习辅导",
    description: "用简单的方式解释复杂概念",
    tone: "blue",
  },
  {
    icon: "↗",
    title: "效率办公",
    description: "帮我整理一份清晰的工作计划",
    tone: "green",
  },
  {
    icon: "☼",
    title: "生活助手",
    description: "想一些今晚好吃又简单的菜",
    tone: "purple",
  },
];

const historyItems = ref(readChatHistory());
const messages = ref([]);
const draft = ref("");
const isThinking = ref(false);
const isDeepThinkingMode = ref(false);
const activeHistory = ref(-1);
const conversationTitle = ref("新的对话");
const messageList = ref(null);
const composerInput = ref(null);
const fileInput = ref(null);
const attachments = ref([]);
const isUploadingAttachment = ref(false);
const activeConversationId = ref(createChatConversationId());
let requestVersion = 0;
let activeRequestController = null;
let uploadVersion = 0;
let activeUploadController = null;

const canSend = computed(
  () =>
    draft.value.trim().length > 0 &&
    !isThinking.value &&
    !isUploadingAttachment.value,
);

function startNewChat() {
  if (!persistCurrentConversation()) return;

  requestVersion += 1;
  activeRequestController?.abort();
  activeRequestController = null;
  uploadVersion += 1;
  activeUploadController?.abort();
  activeUploadController = null;
  messages.value = [];
  attachments.value = [];
  draft.value = "";
  isThinking.value = false;
  isUploadingAttachment.value = false;
  activeHistory.value = -1;
  conversationTitle.value = "新的对话";
  activeConversationId.value = createChatConversationId();
  if (fileInput.value) fileInput.value.value = "";
  nextTick(() => composerInput.value?.focus());
}

function openHistory(item) {
  if (!persistCurrentConversation()) return;

  requestVersion += 1;
  activeRequestController?.abort();
  activeRequestController = null;
  uploadVersion += 1;
  activeUploadController?.abort();
  activeUploadController = null;
  isThinking.value = false;
  isUploadingAttachment.value = false;
  attachments.value = [];
  draft.value = "";
  if (fileInput.value) fileInput.value.value = "";
  const selectedItem =
    historyItems.value.find((conversation) => conversation.id === item.id) ||
    item;
  activeHistory.value = historyItems.value.findIndex(
    (conversation) => conversation.id === selectedItem.id,
  );
  conversationTitle.value = selectedItem.title;
  activeConversationId.value = selectedItem.id;
  messages.value = Array.isArray(selectedItem.messages)
    ? selectedItem.messages.map((message) => ({ ...message }))
    : [];
}

async function removeHistoryItem(item) {
  try {
    await showConfirmDialog({
      title: "删除对话",
      message: `确定删除「${item.title}」吗？删除后无法恢复。`,
      confirmButtonText: "删除",
      cancelButtonText: "取消",
      confirmButtonColor: "#e56b6b",
    });
  } catch {
    return;
  }

  try {
    historyItems.value = deleteChatConversation(item.id);
  } catch (error) {
    console.error("删除聊天历史失败", error);
    showToast("删除失败，请稍后重试");
    return;
  }

  if (activeConversationId.value === item.id) {
    requestVersion += 1;
    activeRequestController?.abort();
    activeRequestController = null;
    uploadVersion += 1;
    activeUploadController?.abort();
    activeUploadController = null;
    messages.value = [];
    attachments.value = [];
    draft.value = "";
    isThinking.value = false;
    isUploadingAttachment.value = false;
    activeHistory.value = -1;
    conversationTitle.value = "新的对话";
    activeConversationId.value = createChatConversationId();
    if (fileInput.value) fileInput.value.value = "";
  } else {
    activeHistory.value = historyItems.value.findIndex(
      (conversation) => conversation.id === activeConversationId.value,
    );
  }

  showToast("对话已删除");
}

function persistCurrentConversation() {
  const savedMessages = messages.value
    .filter((message) => message.content?.trim() || message.attachments?.length)
    .map(({ role, content, attachments: messageAttachments }) => ({
      role,
      content,
      ...(messageAttachments?.length
        ? { attachments: messageAttachments }
        : {}),
    }));

  if (!savedMessages.length) return true;

  const firstUserMessage = savedMessages.find(
    (message) => message.role === "user",
  );
  const conversation = {
    id: activeConversationId.value,
    title: firstUserMessage?.content?.slice(0, 40) || "新的对话",
    messages: savedMessages,
    updatedAt: new Date().toISOString(),
  };

  try {
    historyItems.value = saveChatConversation(conversation);
    conversationTitle.value = conversation.title;
    activeHistory.value = 0;
    return true;
  } catch (error) {
    console.error("保存聊天历史失败", error);
    showToast("无法保存对话记录，请检查浏览器存储空间");
    return false;
  }
}

function stopGeneration() {
  if (!isThinking.value || !activeRequestController) return;
  activeRequestController.abort();
}

async function sendMessage(text = draft.value) {
  const content = text.trim();
  if (!content || isThinking.value || isUploadingAttachment.value) return;

  const history = messages.value
    .filter((message) => message.content.trim())
    .map(({ role, content: messageContent }) => ({
      role,
      content: messageContent,
    }));
  const sentAttachments = [...attachments.value];
  const attachmentRefs = [
    ...new Map(
      [
        ...messages.value.flatMap((message) => message.attachments || []),
        ...sentAttachments,
      ].map((file) => [
        file.filename,
        {
          filename: file.filename,
          content_type: file.content_type,
        },
      ]),
    ).values(),
  ];

  messages.value.push({
    role: "user",
    content,
    attachments: sentAttachments,
  });
  if (messages.value.length === 1)
    conversationTitle.value = content.slice(0, 20);
  draft.value = "";
  isThinking.value = true;
  scrollToLatest();

  const currentRequestVersion = ++requestVersion;
  const controller = new AbortController();
  activeRequestController = controller;

  const assistantIndex = messages.value.length;
  messages.value.push({ role: "assistant", content: "" });

  const pendingCharacters = [];
  let typingTask = null;

  const isStale = () =>
    currentRequestVersion !== requestVersion || controller.signal.aborted;

  async function typeCharacters() {
    while (pendingCharacters.length) {
      if (isStale()) {
        pendingCharacters.length = 0;
        return;
      }

      const assistantMessage = messages.value[assistantIndex];
      if (!assistantMessage) {
        pendingCharacters.length = 0;
        return;
      }

      assistantMessage.content += pendingCharacters.shift();
      await nextTick();
      if (messageList.value) {
        messageList.value.scrollTop = messageList.value.scrollHeight;
      }
      await new Promise((resolve) =>
        window.setTimeout(resolve, pendingCharacters.length > 60 ? 0 : 18),
      );
    }
  }

  function queueCharacters(token) {
    pendingCharacters.push(...Array.from(token));
    if (!typingTask) {
      typingTask = typeCharacters().finally(() => {
        typingTask = null;
      });
    }
  }

  try {
    await sendChatStream(
      { message: content, history, attachments: attachmentRefs },
      queueCharacters,
      controller.signal,
    );
    while (typingTask) await typingTask;
    if (sentAttachments.length) {
      const sentFilenames = new Set(
        sentAttachments.map((file) => file.filename),
      );
      attachments.value = attachments.value.filter(
        (file) => !sentFilenames.has(file.filename),
      );
    }

    if (
      currentRequestVersion === requestVersion &&
      !messages.value[assistantIndex]?.content.trim()
    ) {
      messages.value.splice(assistantIndex, 1);
      showToast("模型未返回有效回答");
      persistCurrentConversation();
    } else if (currentRequestVersion === requestVersion) {
      persistCurrentConversation();
    }
  } catch (error) {
    if (currentRequestVersion === requestVersion) {
      const wasAborted = error.name === "AbortError";
      if (!wasAborted) console.error("发送消息失败", error);
      pendingCharacters.length = 0;
      if (!wasAborted && error.code !== 401) {
        showToast(error.message || "发送消息失败，请稍后重试");
      }
      if (!messages.value[assistantIndex]?.content) {
        messages.value.splice(assistantIndex, 1);
      }
      persistCurrentConversation();
    }
  } finally {
    if (currentRequestVersion === requestVersion) {
      activeRequestController = null;
      isThinking.value = false;
      scrollToLatest();
    }
  }
}

function scrollToLatest() {
  nextTick(() => {
    if (messageList.value)
      messageList.value.scrollTop = messageList.value.scrollHeight;
  });
}

function onComposerKeydown(event) {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
}

async function onFileChange(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  const currentUploadVersion = ++uploadVersion;
  const controller = new AbortController();
  activeUploadController = controller;
  isUploadingAttachment.value = true;
  try {
    const uploadedFile = await uploadChatFile(file, {
      username: "严同学",
      signal: controller.signal,
    });
    if (currentUploadVersion !== uploadVersion) return;
    attachments.value.push(uploadedFile);
    showToast("文件上传成功");
  } catch (error) {
    if (
      currentUploadVersion !== uploadVersion ||
      error.name === "CanceledError" ||
      error.name === "AbortError" ||
      error.code === "ERR_CANCELED"
    ) {
      return;
    }
    console.error("文件上传失败", error);
    showToast(error.message || "文件上传失败，请稍后重试");
  } finally {
    if (currentUploadVersion === uploadVersion) {
      activeUploadController = null;
      isUploadingAttachment.value = false;
    }
    event.target.value = "";
  }
}

function removeAttachment(index) {
  attachments.value.splice(index, 1);
}

async function copyMessage(content) {
  try {
    await navigator.clipboard.writeText(content);
  } catch (error) {
    console.error("复制消息失败", error);
    showToast("复制失败，请检查浏览器权限");
  }
}

function onGlobalKeydown(event) {
  const target = event.target;
  const isEditing = target instanceof HTMLElement && target.isContentEditable;
  if (
    (event.metaKey || event.ctrlKey) &&
    event.key.toLowerCase() === "k" &&
    !isEditing &&
    target?.tagName !== "TEXTAREA" &&
    target?.tagName !== "INPUT"
  ) {
    event.preventDefault();
    startNewChat();
  }
}

onMounted(() => window.addEventListener("keydown", onGlobalKeydown));
onUnmounted(() => {
  persistCurrentConversation();
  window.removeEventListener("keydown", onGlobalKeydown);
  requestVersion += 1;
  activeRequestController?.abort();
  uploadVersion += 1;
  activeUploadController?.abort();
});
</script>

<style scoped>
.chat-shell {
  --ink: #232b38;
  --muted: #9ba2ad;
  --line: #eeeff2;
  --accent: #5278e8;
  display: flex;
  width: 100%;
  height: 100vh;
  min-height: 600px;
  overflow: hidden;
  color: var(--ink);
  background: #fff;
  font-family:
    Inter,
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    "PingFang SC",
    "Microsoft YaHei",
    sans-serif;
}

button {
  font: inherit;
}
.sidebar {
  z-index: 1;
  display: flex;
  flex: 0 0 258px;
  flex-direction: column;
  padding: 27px 17px 15px;
  background: #f8f9fb;
  border-right: 1px solid #f0f1f3;
}
.brand,
.mobile-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  color: inherit;
  font-size: 17px;
  font-weight: 720;
  letter-spacing: -0.5px;
  text-decoration: none;
}
.brand {
  padding: 0 6px;
}
.brand-name span {
  margin-left: 4px;
  color: #a4aab4;
  font-size: 11px;
  font-weight: 650;
  letter-spacing: 0.5px;
}
.brand-mark {
  display: inline-flex;
  width: 29px;
  height: 29px;
  align-items: center;
  justify-content: center;
  gap: 2px;
  border-radius: 10px;
  background: linear-gradient(145deg, #678cf5, #83b9fc);
  box-shadow: 0 4px 10px #668cf433;
}
.brand-mark span {
  width: 3px;
  border-radius: 3px;
  background: white;
}
.brand-mark span:nth-child(1) {
  height: 9px;
  transform: rotate(-35deg);
}
.brand-mark span:nth-child(2) {
  height: 15px;
}
.brand-mark span:nth-child(3) {
  height: 9px;
  transform: rotate(35deg);
}
.new-chat-button {
  display: flex;
  width: 100%;
  height: 43px;
  align-items: center;
  gap: 9px;
  margin-top: 37px;
  padding: 0 12px;
  color: #49566b;
  font-size: 12px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  background: #fff;
  border: 1px solid #eceef2;
  border-radius: 10px;
  box-shadow: 0 2px 6px #26365008;
  transition:
    border-color 0.2s,
    transform 0.2s;
}
.new-chat-button:hover {
  transform: translateY(-1px);
  border-color: #cdd7f6;
}
.plus-icon {
  color: #6889e8;
  font-size: 19px;
  font-weight: 400;
  line-height: 1;
}
.shortcut {
  margin-left: auto;
  padding: 3px 6px;
  color: #9ca4b0;
  font-size: 9px;
  background: #f5f6f8;
  border-radius: 5px;
}
.history-section {
  margin-top: 32px;
}
.section-label {
  margin: 0 9px 11px;
  color: #a2a8b2;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.1px;
}
.history-list {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.history-entry {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 2px;
}
.history-empty {
  margin: 4px 9px;
  color: #a2a8b2;
  font-size: 11px;
}
.history-item {
  display: flex;
  min-width: 0;
  flex: 1;
  height: 37px;
  align-items: center;
  gap: 9px;
  padding: 0 9px;
  overflow: hidden;
  color: #78818e;
  font-size: 11px;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 8px;
}
.history-item svg {
  width: 15px;
  height: 15px;
  flex: 0 0 15px;
  fill: none;
  stroke: #a5acb6;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.2;
}
.history-item span {
  overflow: hidden;
  text-overflow: ellipsis;
}
.history-item:hover,
.history-item--active {
  color: #536b9d;
  background: #edf1fa;
}
.history-item--active svg {
  stroke: #738dd0;
}
.history-delete-button {
  display: grid;
  width: 28px;
  height: 28px;
  flex: 0 0 28px;
  place-items: center;
  color: #a5acb6;
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 7px;
}
.history-delete-button svg {
  width: 15px;
  height: 15px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.3;
}
.history-delete-button:hover,
.history-delete-button:focus-visible {
  color: #d65f5f;
  background: #fff0ef;
}
.sidebar-bottom {
  margin-top: auto;
}
.upgrade-card {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 12px 10px;
  background: linear-gradient(115deg, #f1f3ff, #f8f5ff);
  border: 1px solid #ecebfa;
  border-radius: 11px;
}
.upgrade-sparkle {
  display: grid;
  width: 27px;
  height: 27px;
  flex: 0 0 27px;
  place-items: center;
  color: #7884dc;
  font-size: 15px;
  background: #fff;
  border-radius: 9px;
}
.upgrade-card strong {
  color: #58617c;
  font-size: 10px;
  font-weight: 650;
}
.upgrade-card p {
  margin: 4px 0 0;
  color: #9299ac;
  font-size: 9px;
}
.upgrade-arrow {
  margin-left: auto;
  color: #9ba2c3;
  font-size: 13px;
}
.profile-button {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 9px;
  margin-top: 13px;
  padding: 12px 2px 1px;
  text-align: left;
  cursor: pointer;
  background: none;
  border: 0;
  border-top: 1px solid #eceef1;
}
.avatar {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}
.avatar--profile,
.user-avatar {
  width: 30px;
  height: 30px;
  color: #9a6f5c;
  font-size: 12px;
  background: #f1dfd3;
}
.profile-copy {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
}
.profile-copy strong {
  color: #555e6d;
  font-size: 10px;
  font-weight: 650;
}
.profile-copy small {
  color: #a4aab2;
  font-size: 9px;
}
.profile-more {
  color: #9ea5af;
  font-size: 16px;
}

.chat-main {
  position: relative;
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  background: #fff;
}
.topbar {
  z-index: 2;
  display: flex;
  height: 66px;
  flex: 0 0 66px;
  align-items: center;
  justify-content: space-between;
  padding: 0 38px;
  border-bottom: 1px solid #f5f5f6;
}
.mobile-brand {
  display: none;
}
.conversation-name {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #606979;
  font-size: 11px;
  font-weight: 550;
}
.conversation-name svg {
  width: 13px;
  height: 13px;
  fill: none;
  stroke: #a9afb8;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.4;
}
.topbar-actions {
  display: flex;
  align-items: center;
  gap: 17px;
}
.share-button,
.more-button {
  display: flex;
  align-items: center;
  color: #858d99;
  font-size: 10px;
  cursor: pointer;
  background: none;
  border: 0;
}
.share-button:disabled {
  opacity: 0.48;
  cursor: default;
}
.share-button svg {
  width: 15px;
  height: 15px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.3;
}
.more-button {
  padding: 0;
  transition: color 0.2s;
}
.more-button:hover {
  color: #5278e8;
}
.more-button svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.4;
}

.welcome-view {
  display: grid;
  min-height: 0;
  flex: 1;
  place-items: center;
  overflow-y: auto;
}
.welcome-content {
  width: min(100% - 48px, 650px);
  padding: 20px 0 29px;
  text-align: center;
}
.welcome-mark {
  position: relative;
  width: 76px;
  height: 76px;
  margin: 0 auto 20px;
}
.welcome-orbit {
  position: absolute;
  inset: 3px;
  border: 1px solid #edf0f7;
  border-radius: 50%;
}
.welcome-orbit--two {
  inset: 11px -4px;
  transform: rotate(-31deg);
  border-color: #e8edf7;
}
.welcome-core {
  position: absolute;
  top: 16px;
  left: 16px;
  display: grid;
  width: 44px;
  height: 44px;
  place-items: center;
  color: white;
  font-size: 23px;
  background: linear-gradient(145deg, #7a9cf5, #91b9f4);
  border: 4px solid white;
  border-radius: 16px;
  box-shadow: 0 8px 20px #7197e533;
}
.welcome-dot {
  position: absolute;
  top: 9px;
  right: 7px;
  width: 7px;
  height: 7px;
  background: #a5d6c6;
  border: 2px solid white;
  border-radius: 50%;
}
.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 15px;
  color: #8793a7;
  font-size: 10px;
  font-weight: 550;
  letter-spacing: 0.7px;
}
.eyebrow span {
  width: 5px;
  height: 5px;
  background: #83c7b1;
  border-radius: 50%;
  box-shadow: 0 0 0 3px #83c7b122;
}
.welcome-content h1 {
  margin: 0;
  color: #273344;
  font-size: clamp(29px, 3.2vw, 39px);
  font-weight: 650;
  letter-spacing: -1.6px;
  line-height: 1.36;
}
.mobile-break {
  display: none;
}
.welcome-subtitle {
  margin: 12px 0 30px;
  color: #a0a6b0;
  font-size: 11px;
  line-height: 1.9;
}
.prompt-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  text-align: left;
}
.prompt-card {
  position: relative;
  display: flex;
  min-height: 72px;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  cursor: pointer;
  background: #fff;
  border: 1px solid #eff0f3;
  border-radius: 12px;
  box-shadow: 0 3px 12px #24304a05;
  transition:
    transform 0.18s,
    border-color 0.18s,
    box-shadow 0.18s;
}
.prompt-card:hover {
  transform: translateY(-2px);
  border-color: #dce4f7;
  box-shadow: 0 8px 20px #24304a0b;
}
.prompt-icon {
  display: grid;
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
  place-items: center;
  font-size: 17px;
  border-radius: 11px;
}
.prompt-icon--peach {
  color: #df9c76;
  background: #fff4ed;
}
.prompt-icon--blue {
  color: #7696da;
  background: #eff4ff;
}
.prompt-icon--green {
  color: #72ac91;
  background: #eef8f1;
}
.prompt-icon--purple {
  color: #a58bd2;
  background: #f6f1fc;
}
.prompt-copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 5px;
}
.prompt-copy strong {
  color: #596373;
  font-size: 10px;
  font-weight: 650;
}
.prompt-copy small {
  overflow: hidden;
  color: #a5aab3;
  font-size: 9px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.prompt-arrow {
  position: absolute;
  top: 11px;
  right: 12px;
  color: #c2c7d0;
  font-size: 11px;
}
.suggestion-caption {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-top: 22px;
  color: #b4b8c0;
  font-size: 9px;
  letter-spacing: 0.5px;
}
.suggestion-caption span {
  width: 19px;
  height: 1px;
  background: #eaebee;
}

.message-view {
  min-height: 0;
  flex: 1;
  overflow-y: auto;
  scroll-behavior: smooth;
}
.messages {
  width: min(100% - 48px, 680px);
  margin: 0 auto;
  padding: 48px 0 32px;
}
.message-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 28px;
}
.message-row--user {
  justify-content: flex-end;
}
.assistant-avatar {
  width: 29px;
  height: 29px;
  background: #f0f4ff;
}
.assistant-avatar .brand-mark {
  width: 20px;
  height: 20px;
  border-radius: 7px;
}
.assistant-avatar .brand-mark span {
  width: 2px;
}
.assistant-avatar .brand-mark span:nth-child(1),
.assistant-avatar .brand-mark span:nth-child(3) {
  height: 6px;
}
.assistant-avatar .brand-mark span:nth-child(2) {
  height: 10px;
}
.user-avatar {
  width: 29px;
  height: 29px;
}
.message-content {
  max-width: min(82%, 550px);
}
.message-author {
  margin: 1px 0 8px;
  color: #929aa7;
  font-size: 10px;
}
.message-row--user .message-author {
  text-align: right;
}
.message-bubble {
  color: #566171;
  font-size: 12px;
  line-height: 1.9;
  white-space: pre-line;
}
.message-row--user .message-bubble {
  padding: 11px 15px;
  color: #4f5c72;
  background: #f3f5fa;
  border-radius: 14px 4px 14px 14px;
}
.message-attachments {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 6px;
  margin-top: 7px;
}
.message-attachment {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: 220px;
  padding: 5px 9px;
  overflow: hidden;
  color: #62718a;
  font-size: 10px;
  text-overflow: ellipsis;
  white-space: nowrap;
  background: #f7f8fb;
  border: 1px solid #eceff5;
  border-radius: 8px;
}
.message-tools {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}
.message-tools button {
  display: grid;
  width: 21px;
  height: 21px;
  place-items: center;
  color: #a4abb5;
  font-size: 13px;
  cursor: pointer;
  background: none;
  border: 0;
}
.message-tools svg {
  width: 15px;
  height: 15px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.2;
}
.typing-indicator {
  display: flex;
  gap: 4px;
  padding: 10px 0;
}
.typing-indicator i {
  width: 5px;
  height: 5px;
  background: #9bb0e6;
  border-radius: 50%;
  animation: typing 1s infinite ease-in-out;
}
.typing-indicator i:nth-child(2) {
  animation-delay: 0.14s;
}
.typing-indicator i:nth-child(3) {
  animation-delay: 0.28s;
}
@keyframes typing {
  0%,
  60%,
  100% {
    opacity: 0.35;
    transform: translateY(0);
  }
  30% {
    opacity: 1;
    transform: translateY(-4px);
  }
}

.composer-area {
  width: min(100% - 48px, 690px);
  flex: 0 0 auto;
  align-self: center;
  padding-bottom: 17px;
}
.composer {
  padding: 13px 15px 10px;
  background: #fff;
  border: 1px solid #e9ebef;
  border-radius: 15px;
  box-shadow: 0 7px 25px #28334a0a;
  transition:
    border-color 0.2s,
    box-shadow 0.2s;
}
.composer:focus-within {
  border-color: #cbd6f3;
  box-shadow: 0 7px 25px #6c86d40c;
}
.attachment-list {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  padding: 2px 0 8px;
}
.attachment-chip {
  display: inline-flex;
  max-width: min(250px, 100%);
  align-items: center;
  gap: 6px;
  padding: 4px 7px 4px 10px;
  color: #62718a;
  font-size: 10px;
  background: #f5f7fc;
  border: 1px solid #e8ecf5;
  border-radius: 8px;
}
.attachment-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.attachment-chip button {
  display: grid;
  width: 16px;
  height: 16px;
  flex: 0 0 16px;
  padding: 0;
  color: #8d96a5;
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 50%;
  place-items: center;
}
.attachment-chip button:hover {
  color: #e05252;
  background: #ffecec;
}
.upload-status {
  align-self: center;
  color: #5278e8;
  font-size: 10px;
}
.composer textarea {
  display: block;
  width: 100%;
  min-height: 40px;
  max-height: 120px;
  padding: 4px 2px;
  overflow-y: auto;
  color: #485363;
  font: inherit;
  font-size: 12px;
  line-height: 1.7;
  resize: none;
  background: transparent;
  border: 0;
  outline: none;
}
.composer textarea::placeholder {
  color: #b4bac3;
}
.composer-toolbar,
.composer-tools,
.composer-submit {
  display: flex;
  align-items: center;
}
.composer-toolbar {
  justify-content: space-between;
  margin-top: 4px;
}
.composer-tools {
  gap: 11px;
}
.tool-button,
.send-button,
.stop-button {
  display: grid;
  place-items: center;
  cursor: pointer;
  border: 0;
}
.tool-button {
  width: 25px;
  height: 25px;
  color: #8993a0;
  background: transparent;
  border-radius: 7px;
}
.tool-button:hover {
  color: #627fcd;
  background: #f1f4fb;
}
.tool-button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.tool-button svg {
  width: 17px;
  height: 17px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.3;
}
.file-input {
  display: none;
}
.mode-button {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 8px;
  color: #858d9a;
  font-size: 9px;
  cursor: pointer;
  background: #f8f9fb;
  border: 1px solid #f1f2f5;
  border-radius: 7px;
  transition:
    color 0.2s,
    background-color 0.2s,
    border-color 0.2s;
}
.mode-button--active {
  color: #5278e8;
  background: #edf2ff;
  border-color: #cbd7ff;
}
.mode-sparkle {
  color: #7993dc;
  font-size: 11px;
}
.mode-button--active .mode-sparkle {
  color: #5278e8;
}
.mode-chevron {
  color: #aab0b9;
}
.composer-submit {
  gap: 11px;
}
.enter-hint {
  color: #b4bac3;
  font-size: 8px;
}
.send-button {
  width: 29px;
  height: 29px;
  color: #acb3be;
  background: #f1f2f4;
  border-radius: 9px;
  transition:
    color 0.18s,
    background 0.18s,
    transform 0.18s;
}
.stop-button {
  width: 29px;
  height: 29px;
  color: #fff;
  background: #e47777;
  border-radius: 9px;
  transition:
    background 0.18s,
    transform 0.18s;
}
.stop-button:hover {
  transform: translateY(-1px);
  background: #d96565;
}
.send-button:disabled {
  cursor: default;
}
.send-button--ready {
  color: #fff;
  background: #718de1;
  box-shadow: 0 3px 8px #718de133;
}
.send-button--ready:hover {
  transform: translateY(-1px);
  background: #5f7edb;
}
.send-button svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.5;
}
.stop-button svg {
  width: 14px;
  height: 14px;
  fill: currentColor;
}
.disclaimer {
  margin: 10px 0 0;
  color: #b0b5be;
  font-size: 8px;
  text-align: center;
}
.disclaimer span {
  margin-left: 6px;
  color: #c2c6cd;
}

@media (min-width: 1200px) {
  .welcome-content {
    transform: translateY(-4px);
  }
}
@media (max-width: 760px) {
  .chat-shell {
    min-height: 500px;
  }
  .sidebar {
    display: none;
  }
  .topbar {
    height: 57px;
    flex-basis: 57px;
    padding: 0 17px;
  }
  .mobile-brand {
    display: flex;
    gap: 7px;
    font-size: 13px;
  }
  .mobile-brand .brand-mark {
    width: 24px;
    height: 24px;
    border-radius: 8px;
  }
  .mobile-brand .brand-mark span:nth-child(1),
  .mobile-brand .brand-mark span:nth-child(3) {
    height: 7px;
  }
  .mobile-brand .brand-mark span:nth-child(2) {
    height: 12px;
  }
  .conversation-name {
    display: none;
  }
  .topbar-actions {
    gap: 12px;
  }
  .share-button span {
    display: none;
  }
  .welcome-content {
    width: min(100% - 36px, 440px);
    padding: 21px 0;
  }
  .welcome-mark {
    width: 67px;
    height: 67px;
    margin-bottom: 14px;
  }
  .welcome-core {
    top: 13px;
    left: 13px;
  }
  .welcome-content h1 {
    font-size: 31px;
    letter-spacing: -1.2px;
  }
  .welcome-subtitle {
    margin: 9px 0 24px;
    font-size: 10px;
  }
  .prompt-grid {
    gap: 8px;
  }
  .prompt-card {
    min-height: 65px;
    gap: 9px;
    padding: 10px;
  }
  .prompt-icon {
    width: 30px;
    height: 30px;
    flex-basis: 30px;
  }
  .prompt-copy small {
    max-width: 155px;
    font-size: 8px;
  }
  .prompt-arrow {
    top: 8px;
    right: 8px;
  }
  .composer-area {
    width: calc(100% - 28px);
    padding-bottom: 13px;
  }
  .composer {
    padding: 11px 11px 8px;
  }
  .enter-hint {
    display: none;
  }
  .messages {
    width: calc(100% - 32px);
    padding-top: 27px;
  }
}
@media (max-width: 390px) {
  .prompt-card {
    gap: 7px;
    padding: 9px 7px;
  }
  .prompt-copy strong {
    font-size: 9px;
  }
  .prompt-copy small {
    max-width: 119px;
    font-size: 7px;
  }
  .welcome-subtitle {
    max-width: 310px;
    margin-right: auto;
    margin-left: auto;
  }
}
@media (max-height: 700px) and (min-width: 761px) {
  .welcome-content {
    padding-top: 9px;
    padding-bottom: 12px;
  }
  .welcome-mark {
    width: 61px;
    height: 61px;
    margin-bottom: 10px;
  }
  .welcome-core {
    top: 9px;
    left: 9px;
  }
  .welcome-subtitle {
    margin-bottom: 19px;
  }
  .suggestion-caption {
    margin-top: 14px;
  }
}
</style>
