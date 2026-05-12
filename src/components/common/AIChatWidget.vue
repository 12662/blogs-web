<template>
  <div class="ai-chat-widget">
    <el-button
        v-if="!visible"
        class="ai-chat-widget__trigger"
        type="primary"
        circle
        @click="visible = true"
    >
      <el-icon>
        <ChatDotRound/>
      </el-icon>
    </el-button>

    <section v-else class="ai-chat-widget__panel">
      <header class="ai-chat-widget__header">
        <div>
          <strong>AI 助手</strong>
          <span>基于赵天奇博客文章回答</span>
        </div>
        <el-button text circle @click="visible = false">
          <el-icon>
            <Close/>
          </el-icon>
        </el-button>
      </header>

      <main ref="messageBoxRef" class="ai-chat-widget__messages">
        <div
            v-for="(item, index) in messages"
            :key="index"
            class="ai-chat-widget__message"
            :class="`is-${item.role}`"
        >
          <p>{{ item.content }}</p>
          <div v-if="item.role === 'assistant' && item.references?.length" class="ai-chat-widget__refs">
            <router-link
                v-for="ref in item.references"
                :key="ref.id"
                :to="ref.url"
                class="ai-chat-widget__ref"
            >
              {{ ref.title }}
            </router-link>
          </div>
        </div>
        <div v-if="loading" class="ai-chat-widget__message is-assistant">
          <p>正在检索博客文章...</p>
        </div>
      </main>

      <footer class="ai-chat-widget__footer">
        <el-input
            v-model="input"
            :rows="2"
            type="textarea"
            resize="none"
            maxlength="2000"
            show-word-limit
            placeholder="问问博客里的内容"
            @keydown.enter.exact.prevent="send"
        />
        <el-button type="primary" :loading="loading" :disabled="!input.trim()" @click="send">
          <el-icon>
            <Promotion/>
          </el-icon>
        </el-button>
      </footer>
    </section>
  </div>
</template>

<script setup lang="ts">
import {nextTick, ref} from 'vue';
import {aiChat, type AIArticleReference, type AIChatMessage} from '@/api/ai';

interface ChatMessage extends AIChatMessage {
  references?: AIArticleReference[];
}

const visible = ref(false);
const input = ref('');
const loading = ref(false);
const messageBoxRef = ref<HTMLElement>();
const messages = ref<ChatMessage[]>([
  {
    role: 'assistant',
    content: '你好，我可以根据赵天奇博客文章内容回答问题。',
  },
]);

const send = async () => {
  const message = input.value.trim();
  if (!message || loading.value) {
    return;
  }
  input.value = '';
  messages.value.push({role: 'user', content: message});
  loading.value = true;
  await scrollToBottom();

  try {
    const history = messages.value
        .filter(item => item.content !== message)
        .slice(-6)
        .map(item => ({role: item.role, content: item.content}));
    const res = await aiChat({
      message,
      language: detectLanguage(message),
      history,
    });
    if (res.code === 0) {
      messages.value.push({
        role: 'assistant',
        content: res.data.answer,
        references: res.data.references,
      });
    }
  } finally {
    loading.value = false;
    await scrollToBottom();
  }
};

const detectLanguage = (text: string): 'zh' | 'en' => {
  return /[\u4e00-\u9fa5]/.test(text) ? 'zh' : 'en';
};

const scrollToBottom = async () => {
  await nextTick();
  if (messageBoxRef.value) {
    messageBoxRef.value.scrollTop = messageBoxRef.value.scrollHeight;
  }
};
</script>

<style scoped lang="scss">
.ai-chat-widget {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 2000;
}

.ai-chat-widget__trigger {
  width: 52px;
  height: 52px;
  box-shadow: 0 10px 28px rgba(32, 86, 184, 0.25);
}

.ai-chat-widget__panel {
  width: min(380px, calc(100vw - 32px));
  height: min(560px, calc(100vh - 48px));
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 18px 48px rgba(31, 35, 41, 0.16);
}

.ai-chat-widget__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid #ebeef5;

  div {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  strong {
    font-size: 15px;
    color: #1f2329;
  }

  span {
    font-size: 12px;
    color: #909399;
  }
}

.ai-chat-widget__messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  background: #f7f8fa;
}

.ai-chat-widget__message {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  margin-bottom: 12px;

  p {
    max-width: 84%;
    margin: 0;
    padding: 9px 11px;
    border-radius: 8px;
    line-height: 1.6;
    font-size: 14px;
    white-space: pre-wrap;
    word-break: break-word;
  }

  &.is-user {
    align-items: flex-end;

    p {
      color: #ffffff;
      background: #409eff;
    }
  }

  &.is-assistant p {
    color: #303133;
    background: #ffffff;
    border: 1px solid #ebeef5;
  }
}

.ai-chat-widget__refs {
  max-width: 84%;
  margin-top: 6px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ai-chat-widget__ref {
  padding: 6px 8px;
  border-radius: 6px;
  color: #337ecc;
  background: #ecf5ff;
  font-size: 12px;
  line-height: 1.4;
  text-decoration: none;
  word-break: break-word;

  &:hover {
    color: #409eff;
  }
}

.ai-chat-widget__footer {
  display: grid;
  grid-template-columns: 1fr 42px;
  gap: 10px;
  padding: 12px;
  border-top: 1px solid #ebeef5;
  background: #ffffff;

  .el-button {
    height: 54px;
  }
}

@media (max-width: 640px) {
  .ai-chat-widget {
    right: 16px;
    bottom: 16px;
  }
}
</style>
