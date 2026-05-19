<template>
  <section class="ai-chat-panel" :class="{'is-page': pageMode}">
    <header class="ai-chat-panel__header" @pointerdown="$emit('drag-start', $event)">
      <div>
        <strong>{{ title }}</strong>
        <span>{{ subtitle }}</span>
      </div>
      <div class="ai-chat-panel__actions">
        <el-button text circle title="清空聊天记录" @click="clearHistory">
          <el-icon>
            <Delete/>
          </el-icon>
        </el-button>
        <el-button v-if="showClose" text circle title="关闭" @click="$emit('close')">
          <el-icon>
            <Close/>
          </el-icon>
        </el-button>
      </div>
    </header>

    <div v-if="showSuggestions" class="ai-chat-panel__suggestions">
      <button
          v-for="item in suggestionList"
          :key="item.prompt"
          type="button"
          class="ai-chat-panel__suggestion"
          :disabled="loading"
          @click="handleSuggestion(item)"
      >
        {{ item.label }}
      </button>
    </div>

    <div class="ai-chat-panel__body">
      <main
          ref="messageBoxRef"
          class="ai-chat-panel__messages"
          @scroll="handleMessageScroll"
          @wheel="handleMessageWheel"
          @touchstart="handleMessageTouchStart"
          @touchmove="handleMessageTouchMove"
      >
        <div
            v-for="(item, index) in messages"
            :key="index"
            class="ai-chat-panel__message"
            :class="`is-${item.role}`"
        >
          <div class="ai-chat-panel__bubble">
            <div
                class="ai-chat-panel__content"
                :class="{'is-markdown': item.role === 'assistant'}"
                v-html="renderContent(item, index)"
            />
            <div v-if="showBubbleMeta(item, index)" class="ai-chat-panel__bubble-meta">
              <span v-if="messageModelLabel(item)" class="ai-chat-panel__model-badge">
                {{ messageModelLabel(item) }}
              </span>
              <el-button
                  v-if="canCopyMessage(item, index)"
                  class="ai-chat-panel__copy"
                  text
                  size="small"
                  @click="copyMessage(item.content)"
              >
                复制
              </el-button>
            </div>
          </div>
          <div v-if="shouldShowReferences(item)" class="ai-chat-panel__refs">
            <span class="ai-chat-panel__refs-title">参考文章</span>
            <router-link
                v-for="(ref, refIndex) in item.references"
                :key="`${ref.id}-${refIndex}`"
                :to="articleRoute(ref)"
                class="ai-chat-panel__ref"
                @click="$emit('close')"
            >
              <span class="ai-chat-panel__ref-index">{{ refIndex + 1 }}</span>
              <span>{{ ref.title }}</span>
            </router-link>
          </div>
        </div>
      </main>
      <button
          v-if="showScrollBottom"
          type="button"
          class="ai-chat-panel__scroll-bottom"
          title="回到底部"
          @click="scrollToBottom"
      >
        <span>↓</span>
      </button>
    </div>

    <footer class="ai-chat-panel__footer" :class="{'has-model-select': chatModels.length > 0}">
      <el-input
          v-model="input"
          :rows="2"
          type="textarea"
          resize="none"
          maxlength="2000"
          show-word-limit
          placeholder="问问博客里的内容"
          @keydown.enter.exact.prevent="send()"
      />
      <div
          v-if="chatModels.length > 0"
          class="ai-chat-panel__model-field"
      >
        <span>当前模型</span>
        <el-select
            v-model="selectedModel"
            class="ai-chat-panel__model-select"
            filterable
            :loading="modelSyncing"
            :disabled="loading || modelSyncing || chatModels.length <= 1"
            :teleported="true"
            popper-class="ai-chat-model-popper"
            placeholder="模型"
            @change="handleModelChange"
        >
          <el-option
              v-for="item in chatModels"
              :key="item.name"
              :label="item.name"
              :value="item.name"
          />
        </el-select>
      </div>
      <el-button type="primary" :loading="loading" :disabled="!input.trim()" @click="send()">
        <el-icon>
          <Promotion/>
        </el-icon>
      </el-button>
    </footer>
  </section>
</template>

<script setup lang="ts">
import {nextTick, onBeforeUnmount, onMounted, ref, watch} from 'vue';
import type {RouteLocationRaw} from 'vue-router';
import {ElMessage} from 'element-plus';
import {
  aiChatStream,
  type AIArticleReference,
  type AIChatMessage,
  type AIChatModel,
  getAIChatModels,
  getAIQuickReplies,
  updateCurrentAIModel
} from '@/api/ai';

interface ChatMessage extends AIChatMessage {
  references?: AIArticleReference[];
}

interface Suggestion {
  label: string;
  prompt: string;
  action: 'intro' | 'techStack' | 'tarot';
}

const props = withDefaults(defineProps<{
  historyKey?: string;
  title?: string;
  subtitle?: string;
  showClose?: boolean;
  showSuggestions?: boolean;
  pageMode?: boolean;
}>(), {
  historyKey: 'ai-chat-widget-history',
  title: 'AI 助手',
  subtitle: '基于天奇的个人知识库构建',
  showClose: false,
  showSuggestions: true,
  pageMode: false,
});

defineEmits<{
  close: [];
  'drag-start': [event: PointerEvent];
}>();

const suggestionList: Suggestion[] = [
  {label: '介绍你自己', prompt: '介绍你自己', action: 'intro'},
  {label: '网站技术栈', prompt: '网站技术栈', action: 'techStack'},
  {label: '占卜运势', prompt: '占卜运势', action: 'tarot'},
];

const welcomeMessage = (): ChatMessage => ({
  role: 'assistant',
  content: '你好，有什么我可以帮你的吗？',
});

const defaultIntroReply = '你好，我是这个博客里的 AI 助手。你可以问我博客文章里的技术点，也可以让我帮你解释某个概念。如果博客里有相关内容，我会优先结合博客回答；如果没有，我也会先说明情况，再用通用知识补充。';
const defaultTechStackReply = '这个网站主要使用 Vue3 构建前端，Go Gin 构建后端，并结合 MySQL、Redis、Elasticsearch 8 和通义千问大模型完成博客管理、搜索、RAG 检索和 AI 问答。';

const loadMessages = (): ChatMessage[] => {
  try {
    const raw = localStorage.getItem(props.historyKey);
    if (!raw) {
      return [welcomeMessage()];
    }
    const parsed = JSON.parse(raw) as ChatMessage[];
    if (!Array.isArray(parsed)) {
      return [welcomeMessage()];
    }
    const validMessages = parsed.filter(item => {
      return item?.role && typeof item.content === 'string' && item.content.trim();
    });
    return validMessages.length > 0 ? validMessages : [welcomeMessage()];
  } catch {
    return [welcomeMessage()];
  }
};

const input = ref('');
const loading = ref(false);
const modelSyncing = ref(false);
const chatModels = ref<AIChatModel[]>([]);
const selectedModel = ref('');
const syncedCurrentModel = ref('');
const lastSelectedModel = ref('');
const showScrollBottom = ref(false);
const shouldAutoScroll = ref(true);
const isUserReading = ref(false);
const messageBoxRef = ref<HTMLElement>();
const messages = ref<ChatMessage[]>(loadMessages());
const quickReplies = ref({
  intro_reply: '',
  tech_stack_reply: '',
});
const tarotSession = ref<{
  active: boolean;
}>();
const AUTO_SCROLL_THRESHOLD = 80;
const AUTO_SCROLL_RESUME_THRESHOLD = 8;
let scrollFrame: number | undefined;
let autoScrollQueued = false;
let touchStartY = 0;
let manualScrollPaused = false;
let lastMessageScrollTop = 0;
const CURRENT_MODEL_EVENT = 'ai-current-model-updated';

interface TarotCard {
  number: number;
  name: string;
  en: string;
  image: string;
  state: string;
  advice: string;
}

watch(
    messages,
    value => {
      const savedMessages = value.filter(item => item.content.trim()).slice(-30);
      localStorage.setItem(props.historyKey, JSON.stringify(savedMessages));
    },
    {deep: true},
);

const loadQuickReplies = async () => {
  try {
    const res = await getAIQuickReplies();
    if (res.code === 0) {
      quickReplies.value = res.data;
    }
  } catch {
    // 固定回复加载失败时使用前端兜底文案，不能影响普通聊天。
  }
};

loadQuickReplies();

const loadChatModels = async () => {
  try {
    const res = await getAIChatModels();
    if (res.code !== 0) {
      return;
    }
    chatModels.value = Array.isArray(res.data.models) ? res.data.models : [];
    const currentModel = res.data.current_model || chatModels.value[0]?.name || '';
    syncedCurrentModel.value = currentModel;
    selectedModel.value = chatModels.value.some(item => item.name === currentModel)
        ? currentModel
        : chatModels.value[0]?.name || '';
    lastSelectedModel.value = selectedModel.value;
  } catch {
    chatModels.value = [];
    selectedModel.value = '';
    syncedCurrentModel.value = '';
    lastSelectedModel.value = '';
  }
};

loadChatModels();

const handleModelChange = async (name: string) => {
  if (!name) {
    return;
  }
  if (name === syncedCurrentModel.value) {
    lastSelectedModel.value = name;
    return;
  }
  const previous = lastSelectedModel.value;
  modelSyncing.value = true;
  try {
    const res = await updateCurrentAIModel(name);
    if (res.code === 0) {
      syncedCurrentModel.value = name;
      lastSelectedModel.value = name;
      window.dispatchEvent(new CustomEvent(CURRENT_MODEL_EVENT, {
        detail: {model: name, source: 'chat-panel'},
      }));
      ElMessage.success('当前模型已更新');
      return;
    }
    selectedModel.value = previous;
  } catch {
    selectedModel.value = previous;
  } finally {
    modelSyncing.value = false;
  }
};

const handleExternalCurrentModelUpdate = (event: Event) => {
  const detail = (event as CustomEvent<{ model?: string; source?: string }>).detail;
  if (detail?.source === 'chat-panel') {
    return;
  }
  void loadChatModels();
};

onMounted(() => {
  window.addEventListener(CURRENT_MODEL_EVENT, handleExternalCurrentModelUpdate);
  handleMessageScroll();
});

onBeforeUnmount(() => {
  window.removeEventListener(CURRENT_MODEL_EVENT, handleExternalCurrentModelUpdate);
  if (scrollFrame) {
    window.cancelAnimationFrame(scrollFrame);
  }
});

const send = async (preset?: string) => {
  const message = (preset ?? input.value).trim();
  if (!message || loading.value) {
    return;
  }

  if (tarotSession.value?.active) {
    input.value = '';
    handleTarotInput(message);
    return;
  }

  const history = messages.value
      .filter(item => item.content.trim())
      .slice(-6)
      .map(item => ({role: item.role, content: item.content}));

  input.value = '';
  messages.value.push({role: 'user', content: message});
  messages.value.push({
    role: 'assistant',
    content: '',
    references: [],
    model: selectedModel.value || syncedCurrentModel.value || '',
  });
  const assistantIndex = messages.value.length - 1;
  const typewriter = createTypewriter(assistantIndex);
  loading.value = true;
  await scrollToBottom();

  try {
    await aiChatStream( 
        {
          message,
          language: detectLanguage(message),
          model: selectedModel.value || undefined,
          history,
        },
        {
          onModel: model => {
            messages.value[assistantIndex].model = model;
          },
          onSources: sources => {
            messages.value[assistantIndex].references = sources;
            scheduleAutoScroll();
          },
          onDelta: content => {
            typewriter.push(content);
          },
        },
    );
    await typewriter.finish();
    if (!messages.value[assistantIndex].content.trim()) {
      messages.value[assistantIndex].content = '抱歉，我暂时没有生成有效回答。';
    }
    if (answerHasNoBlogContent(messages.value[assistantIndex].content)) {
      messages.value[assistantIndex].references = [];
    }
  } catch (error) {
    console.error(error);
    typewriter.stop();
    messages.value[assistantIndex].content = '抱歉，AI 回答暂时失败，请稍后再试。';
    messages.value[assistantIndex].references = [];
  } finally {
    loading.value = false;
    scheduleAutoScroll();
  }
};

const handleSuggestion = (item: Suggestion) => {
  if (loading.value) {
    return;
  }
  if (item.action === 'intro') {
    pushFixedReply(item.prompt, quickReplies.value.intro_reply || defaultIntroReply);
    return;
  }
  if (item.action === 'techStack') {
    pushFixedReply(item.prompt, quickReplies.value.tech_stack_reply || defaultTechStackReply);
    return;
  }
  startTarotReading(item.prompt);
};

const pushFixedReply = async (question: string, answer: string) => {
  await pushLocalReply(question, answer);
};

const pushLocalReply = async (question: string, answer: string) => {
  messages.value.push({role: 'user', content: question});
  await scrollToBottom();
  await streamAssistantReply(answer);
};

const streamAssistantReply = async (answer: string) => {
  messages.value.push({role: 'assistant', content: '', references: []});
  const assistantIndex = messages.value.length - 1;
  const typewriter = createTypewriter(assistantIndex);
  loading.value = true;
  await scrollToBottom();
  try {
    typewriter.push(answer);
    await typewriter.finish();
  } finally {
    loading.value = false;
    scheduleAutoScroll();
  }
};

const tarotCards: TarotCard[] = [
  {number: 1, name: '愚者', en: 'The Fool', image: '背着小包的人站在崖边，前方是新旅程。', state: '新的开始、轻装上阵、敢于尝试。', advice: '今天适合迈出第一步，但不要忘了看清脚下。'},
  {number: 2, name: '女祭司', en: 'The High Priestess', image: '安静的女性坐在帷幕前，手中握着智慧卷轴。', state: '直觉、观察、隐藏信息逐渐浮现。', advice: '先听听内心的判断，答案可能已经在你心里。'},
  {number: 3, name: '女皇', en: 'The Empress', image: '丰盛花园中的女皇，象征滋养与创造。', state: '成长、照顾、资源开始变得充足。', advice: '把注意力放在长期滋养你的事物上。'},
  {number: 4, name: '皇帝', en: 'The Emperor', image: '坐在石座上的统治者，秩序清晰。', state: '结构、执行、边界和责任。', advice: '今天需要一点规则感，把事情拆清楚再推进。'},
  {number: 5, name: '教皇', en: 'The Hierophant', image: '智者向学生传递传统知识。', state: '经验、规则、来自前人的方法。', advice: '不要硬闯，参考成熟路径会更省力。'},
  {number: 6, name: '恋人', en: 'The Lovers', image: '两个人在明亮的天空下做出选择。', state: '关系、选择、价值观的一致。', advice: '认真看待你的偏好，别只选看起来正确的路。'},
  {number: 7, name: '战车', en: 'The Chariot', image: '战车向前，驾驶者稳住方向。', state: '推进、掌控、意志力。', advice: '今天适合主动出击，但方向要统一。'},
  {number: 8, name: '力量', en: 'Strength', image: '温柔的人安抚狮子，力量来自稳定。', state: '耐心、温和而坚定、内在韧性。', advice: '柔一点反而更有力量，别急着硬碰硬。'},
  {number: 9, name: '隐士', en: 'The Hermit', image: '提灯的人独自行走，寻找真正答案。', state: '独处、反思、内在指引。', advice: '留一点安静时间，今天的关键不是热闹。'},
  {number: 10, name: '命运之轮', en: 'Wheel of Fortune', image: '轮盘转动，局势开始变化。', state: '转机、机会、节奏转换。', advice: '顺势而为，抓住突然出现的小窗口。'},
  {number: 11, name: '正义', en: 'Justice', image: '天平与长剑并列，象征清晰判断。', state: '公平、判断、因果回到桌面上。', advice: '用事实做决定，少被一时情绪带走。'},
  {number: 12, name: '倒吊人', en: 'The Hanged Man', image: '倒挂的人平静观察世界。', state: '暂停、换角度、短暂等待。', advice: '如果推不动，就先换个视角。'},
  {number: 13, name: '死神', en: 'Death', image: '旧事物退场，新空间被打开。', state: '结束、更新、清理旧负担。', advice: '今天适合断舍离，把耗能的东西放下。'},
  {number: 14, name: '节制', en: 'Temperance', image: '天使在两个杯子之间调和水流。', state: '平衡、协作、慢慢调准比例。', advice: '别走极端，今天最好的答案在中间地带。'},
  {number: 15, name: '恶魔', en: 'The Devil', image: '锁链与诱惑同在，提醒人看见束缚。', state: '欲望、拖延、被习惯牵住。', advice: '识别真正卡住你的习惯，然后轻轻松开它。'},
  {number: 16, name: '高塔', en: 'The Tower', image: '闪电击中高塔，旧结构被打破。', state: '突变、真相显露、旧方案需要重建。', advice: '别怕调整计划，拆掉不稳的地方是好事。'},
  {number: 17, name: '星星', en: 'The Star', image: '星空下的人把水倒回大地与河流。', state: '希望、疗愈、灵感回流。', advice: '相信缓慢恢复的力量，今天适合重新点亮目标。'},
  {number: 18, name: '月亮', en: 'The Moon', image: '月光照着小路，前方有雾。', state: '不确定、潜意识、信息尚未清晰。', advice: '别急着下最终结论，先验证你看到的线索。'},
  {number: 19, name: '太阳', en: 'The Sun', image: '阳光照亮道路，能量明朗。', state: '开心、公开、顺利推进。', advice: '今天适合把成果亮出来，别太谦虚。'},
  {number: 20, name: '审判', en: 'Judgement', image: '号角响起，人们从旧梦中醒来。', state: '复盘、召唤、重要决定。', advice: '回头看一眼旧经验，你会知道下一步。'},
  {number: 21, name: '世界', en: 'The World', image: '圆环中的舞者完成一段旅程。', state: '完成、整合、阶段性圆满。', advice: '适合收尾和总结，把成果整理成可复用的东西。'},
  {number: 22, name: '魔术师', en: 'The Magician', image: '桌上摆着工具，手指连接天地。', state: '行动力、资源整合、把想法落地。', advice: '你手里的工具够用了，今天可以开始动手。'},
];

const tarotIntro = `今天我们来玩一个「三张塔罗牌游戏」。

### 玩法
1. 先在心里默念一个你今天关心的问题，可以很具体，比如“今天适不适合推进计划”，也可以宽一点，比如“请给我今天的生活指引”。
2. 凭直觉从 1 到 22 里选出 **3 个不同数字**，按顺序发给我，例如：2 5 9(中间有空格)。

3. 三个数字分别代表：
- 第 1 个数字：现状，你目前的真实状态或事情的起因。
- 第 2 个数字：挑战，你可能遇到的阻碍、盲点或变数。
- 第 3 个数字：建议，破局方法和今天最终的发展趋势。

准备好后，直接输入 3 个不同数字就可以
如果不想玩了，输入 1 就可以随时退出。`;

const startTarotReading = async (question: string) => {
  tarotSession.value = {active: true};
  await pushLocalReply(question, tarotIntro);
};

const handleTarotInput = async (message: string) => {
  if (!tarotSession.value?.active) {
    return;
  }
  messages.value.push({role: 'user', content: message});
  await scrollToBottom();

  if (message.trim() === '1') {
    tarotSession.value = undefined;
    await streamAssistantReply('已退出本次占卜。你可以继续问我博客内容，或者重新点击“占卜运势”开始新的牌阵。');
    return;
  }

  const numbers = message.match(/\d+/g)?.map(item => Number(item)) || [];
  const uniqueNumbers = Array.from(new Set(numbers));
  if (numbers.length !== 3 || uniqueNumbers.length !== 3 || numbers.some(item => item < 1 || item > 22)) {
    await streamAssistantReply('这个牌阵需要输入 3 个不同数字，并且每个数字都要在 1 到 22 之间。你可以像这样输入：2 5 9。');
    return;
  }

  tarotSession.value = undefined;
  await streamAssistantReply(buildTarotAnswer(numbers));
};

const buildTarotAnswer = (numbers: number[]) => {
  const roles = ['现状', '挑战', '建议'];
  const cards = numbers.map(number => tarotCards.find(card => card.number === number)!);
  const score = Math.min(98, 72 + Math.floor(Math.random() * 18) + cards.filter(card => ['太阳', '星星', '世界', '魔术师', '命运之轮'].includes(card.name)).length * 3);
  const luckyThings = ['蓝色小物', '一杯热茶', '写下三件待办', '提前十分钟出门', '整理桌面', '听一首轻快的歌'];
  const luckyThing = luckyThings[Math.floor(Math.random() * luckyThings.length)];

  const detail = cards.map((card, index) => {
    return `#### 第 ${index + 1} 张牌（代表${roles[index]}）：数字 ${card.number} —— ${card.name}（${card.en}）
- 牌面意象：${card.image}
- 状态解析：${card.state}
- 对你的提示：${card.advice}`;
  }).join('\n\n');

  return `你选出的数字是 ${numbers.join('、')}。

### 你的互动塔罗牌阵解析

${detail}

### 三张牌组合
这组三张牌的组合重点在于“先看清自己，再调整节奏，最后把行动落到具体处”。第一张牌说明你今天真正站在哪个位置，第二张牌提醒你不要忽略阻力，第三张牌则给出比较清晰的破局方向。整体来看，这不是完全被动等待的一天，而是适合做小幅调整、主动整理、顺势推进的一天。

### 今日运势总结
今日运势偏好，幸运值 ${score}/100。你今天更适合处理已经有基础的事情，不太适合一口气开太多新坑。若遇到卡顿，先别急着否定自己，可以把问题拆小，再从最容易完成的一步开始。今天的好运更像是“越整理越顺”的类型：你越清楚自己要什么，事情就越容易出现入口。

今日幸运物：${luckyThing}。`;
};

const createTypewriter = (targetIndex: number) => {
  let pending = '';
  let timer: ReturnType<typeof window.setInterval> | undefined;

  const start = () => {
    if (timer) {
      return;
    }
    timer = window.setInterval(() => {
      if (!pending) {
        stop();
        return;
      }
      const next = pending.slice(0, 2);
      pending = pending.slice(2);
      const target = messages.value[targetIndex];
      if (target) {
        target.content += next;
      }
      scheduleAutoScroll();
    }, 16);
  };

  const stop = () => {
    if (timer) {
      window.clearInterval(timer);
      timer = undefined;
    }
  };

  return {
    push(content: string) {
      pending += content;
      start();
    },
    stop,
    finish() {
      return new Promise<void>(resolve => {
        const checker = window.setInterval(() => {
          if (!pending && !timer) {
            window.clearInterval(checker);
            resolve();
          }
        }, 20);
      });
    },
  };
};

const clearHistory = () => {
  tarotSession.value = undefined;
  manualScrollPaused = false;
  lastMessageScrollTop = 0;
  messages.value = [welcomeMessage()];
  localStorage.removeItem(props.historyKey);
};

const copyMessage = async (content: string) => {
  const text = content.trim();
  if (!text) {
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    ElMessage.success('已复制');
  } catch {
    if (fallbackCopy(text)) {
      ElMessage.success('已复制');
      return;
    }
    ElMessage.error('复制失败');
  }
};

const fallbackCopy = (text: string) => {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', 'readonly');
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  textarea.style.top = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
  }
};

const isWelcomeMessage = (item: ChatMessage, index: number) => {
  return index === 0 && item.role === 'assistant' && item.content === welcomeMessage().content && !item.references?.length;
};

const canCopyMessage = (item: ChatMessage, index: number) => {
  return Boolean(item.content.trim()) && !isWelcomeMessage(item, index);
};

const messageModelLabel = (item: ChatMessage) => {
  if (item.role !== 'assistant' || !item.model) {
    return '';
  }
  return item.model;
};

const showBubbleMeta = (item: ChatMessage, index: number) => {
  return Boolean(messageModelLabel(item)) || canCopyMessage(item, index);
};

const answerHasNoBlogContent = (content: string) => {
  const value = content.toLowerCase();
  return [
    '在天奇的博客中暂时没有找到相关内容',
    '博客中暂时没有找到相关内容',
    '没有在博客文章中找到足够相关的内容',
    'could not find relevant information',
    "couldn't find relevant information",
  ].some(phrase => value.includes(phrase.toLowerCase()));
};

const shouldShowReferences = (item: ChatMessage) => {
  const content = item.content?.trim() || '';
  return item.role === 'assistant'
      && Boolean(item.references?.length)
      && Boolean(content)
      && !answerHasNoBlogContent(content);
};

const renderContent = (item: ChatMessage, index: number) => {
  const content = item.content || (
      loading.value && index === messages.value.length - 1 && item.role === 'assistant'
          ? '正在检索博客文章并生成回答...'
          : ''
  );
  if (item.role === 'assistant') {
    return renderMarkdown(content);
  }
  return renderPlain(content);
};

const renderPlain = (content: string) => {
  return `<p>${escapeHtml(content)}</p>`;
};

const renderMarkdown = (content: string) => {
  const lines = content.split('\n');
  const html: string[] = [];
  let inCode = false;
  let codeLang = '';

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('```')) {
      if (inCode) {
        html.push('</code></pre>');
        inCode = false;
        codeLang = '';
      } else {
        codeLang = trimmed.replace(/^```/, '').trim().toLowerCase();
        html.push(`<pre><code class="language-${escapeAttribute(codeLang)}">`);
        inCode = true;
      }
      continue;
    }

    if (inCode) {
      html.push(`${highlightCode(line, codeLang)}\n`);
      continue;
    }

    if (!trimmed) {
      html.push('<br>');
      continue;
    }

    const heading = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      html.push(`<h4>${renderInline(heading[2])}</h4>`);
      continue;
    }

    const ordered = trimmed.match(/^(\d+)[.、]\s+(.+)$/);
    if (ordered) {
      html.push(`<p class="ai-chat-panel__md-list">${ordered[1]}. ${renderInline(ordered[2])}</p>`);
      continue;
    }

    const unordered = trimmed.match(/^[-*]\s+(.+)$/);
    if (unordered) {
      html.push(`<p class="ai-chat-panel__md-list">• ${renderInline(unordered[1])}</p>`);
      continue;
    }

    if (/^-{3,}$/.test(trimmed)) {
      html.push('<hr>');
      continue;
    }

    html.push(`<p>${renderInline(trimmed)}</p>`);
  }

  if (inCode) {
    html.push('</code></pre>');
  }
  return html.join('');
};

const renderInline = (content: string) => {
  return escapeHtml(content)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>');
};

const highlightCode = (line: string, lang: string) => {
  if (!['js', 'javascript', 'ts', 'typescript', 'vue', 'go', 'golang', 'json'].includes(lang)) {
    return escapeHtml(line);
  }
  const keywords = new Set([
    'const', 'let', 'var', 'function', 'return', 'if', 'else', 'export', 'default', 'import', 'from',
    'new', 'class', 'async', 'await', 'for', 'while', 'switch', 'case', 'break', 'continue', 'type',
    'interface', 'struct', 'func', 'package', 'map', 'range',
  ]);
  const functions = new Set([
    'ref', 'watch', 'reactive', 'computed', 'onMounted', 'defineProps', 'defineEmits', 'console',
    'log', 'JSON', 'parse', 'stringify', 'append', 'map', 'filter', 'reduce',
  ]);
  const tokenRe = /(\/\/.*|"(?:\\.|[^"])*"|'(?:\\.|[^'])*'|`(?:\\.|[^`])*`|\b[A-Za-z_$][\w$]*\b|\b\d+(?:\.\d+)?\b)/g;
  let result = '';
  let lastIndex = 0;
  line.replace(tokenRe, (token, ...args) => {
    const offset = args[args.length - 2] as number;
    result += escapeHtml(line.slice(lastIndex, offset));
    const safeToken = escapeHtml(token);
    if (token.startsWith('//')) {
      result += `<span class="token-comment">${safeToken}</span>`;
    } else if (/^["'`]/.test(token)) {
      result += `<span class="token-string">${safeToken}</span>`;
    } else if (/^\d/.test(token)) {
      result += `<span class="token-number">${safeToken}</span>`;
    } else if (keywords.has(token)) {
      result += `<span class="token-keyword">${safeToken}</span>`;
    } else if (functions.has(token)) {
      result += `<span class="token-function">${safeToken}</span>`;
    } else {
      result += safeToken;
    }
    lastIndex = offset + token.length;
    return token;
  });
  result += escapeHtml(line.slice(lastIndex));
  return result;
};

const escapeHtml = (content: string) => {
  return content
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
};

const escapeAttribute = (content: string) => {
  return content.replace(/[^a-z0-9_-]/g, '');
};

const articleRoute = (ref: AIArticleReference): RouteLocationRaw => {
  if (ref.id) {
    return {name: 'article', params: {id: ref.id}};
  }
  try {
    const url = new URL(ref.url);
    const matched = url.pathname.match(/\/article\/([^/]+)/);
    if (matched?.[1]) {
      return {name: 'article', params: {id: matched[1]}};
    }
  } catch {
    const matched = ref.url.match(/\/article\/([^/]+)/);
    if (matched?.[1]) {
      return {name: 'article', params: {id: matched[1]}};
    }
  }
  return ref.url || '/';
};

const detectLanguage = (text: string): 'zh' | 'en' => {
  return /[\u4e00-\u9fa5]/.test(text) ? 'zh' : 'en';
};

const isNearBottom = (threshold = AUTO_SCROLL_THRESHOLD) => {
  const box = messageBoxRef.value;
  if (!box) {
    return true;
  }
  return box.scrollHeight - box.scrollTop - box.clientHeight <= threshold;
};

const scheduleAutoScroll = () => {
  if (autoScrollQueued) {
    return;
  }
  autoScrollQueued = true;
  nextTick(() => {
    autoScrollQueued = false;
    if (manualScrollPaused || isUserReading.value || (!shouldAutoScroll.value && !isNearBottom())) {
      handleMessageScroll();
      return;
    }
    requestScrollToBottom(false);
  });
};

const scrollToBottom = async () => {
  manualScrollPaused = false;
  isUserReading.value = false;
  shouldAutoScroll.value = true;
  await nextTick();
  requestScrollToBottom(true);
};

const requestScrollToBottom = (force: boolean) => {
  const box = messageBoxRef.value;
  if (!box) {
    return;
  }
  if (!force) {
    handleMessageScroll();
    if (manualScrollPaused || isUserReading.value || !shouldAutoScroll.value) {
      return;
    }
  }
  if (scrollFrame) {
    return;
  }
  scrollFrame = window.requestAnimationFrame(() => {
    scrollFrame = undefined;
    const latestBox = messageBoxRef.value;
    if (!latestBox) {
      return;
    }
    latestBox.scrollTop = latestBox.scrollHeight;
    isUserReading.value = false;
    shouldAutoScroll.value = true;
    handleMessageScroll();
  });
};

const handleMessageScroll = () => {
  const box = messageBoxRef.value;
  if (!box) {
    showScrollBottom.value = false;
    return;
  }
  const currentScrollTop = box.scrollTop;
  const scrollingUp = currentScrollTop < lastMessageScrollTop - 1;
  const scrollingDown = currentScrollTop > lastMessageScrollTop + 1;
  if (scrollingUp) {
    pauseAutoScrollForReading();
  }
  const distanceToBottom = box.scrollHeight - box.scrollTop - box.clientHeight;
  const nearBottom = distanceToBottom <= AUTO_SCROLL_THRESHOLD;
  const returnedToBottom = distanceToBottom <= AUTO_SCROLL_RESUME_THRESHOLD;
  if (manualScrollPaused && returnedToBottom && scrollingDown) {
    manualScrollPaused = false;
    isUserReading.value = false;
  } else if (!manualScrollPaused && returnedToBottom) {
    isUserReading.value = false;
  }
  shouldAutoScroll.value = !manualScrollPaused && nearBottom && !isUserReading.value;
  showScrollBottom.value = box.scrollHeight > box.clientHeight + 24 && !nearBottom;
  lastMessageScrollTop = currentScrollTop;
};

const handleMessageWheel = (event: WheelEvent) => {
  if (event.deltaY < 0) {
    pauseAutoScrollForReading();
  }
  stopScrollChain(event, event.deltaY);
};

const handleMessageTouchStart = (event: TouchEvent) => {
  touchStartY = event.touches[0]?.clientY ?? 0;
};

const handleMessageTouchMove = (event: TouchEvent) => {
  const currentY = event.touches[0]?.clientY ?? touchStartY;
  const deltaY = touchStartY - currentY;
  if (deltaY < 0) {
    pauseAutoScrollForReading();
  }
  stopScrollChain(event, deltaY);
  touchStartY = currentY;
};

const pauseAutoScrollForReading = () => {
  manualScrollPaused = true;
  isUserReading.value = true;
  shouldAutoScroll.value = false;
  if (scrollFrame) {
    window.cancelAnimationFrame(scrollFrame);
    scrollFrame = undefined;
  }
};

const stopScrollChain = (event: WheelEvent | TouchEvent, deltaY: number) => {
  const box = messageBoxRef.value;
  if (!box) {
    return;
  }
  const atTop = box.scrollTop <= 0;
  const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight <= 1;
  if ((deltaY < 0 && atTop) || (deltaY > 0 && atBottom)) {
    event.preventDefault();
  }
  event.stopPropagation();
};
</script>

<style scoped lang="scss">
.ai-chat-panel {
  width: min(700px, calc(100vw - 24px));
  height: min(760px, calc(100dvh - 80px));
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 18px 48px rgba(31, 35, 41, 0.16);

  &.is-page {
    width: min(900px, calc(100vw - 48px));
    height: min(760px, calc(100dvh - 75px));
    min-height: min(540px, calc(100dvh - 132px));
    box-shadow: 0 20px 60px rgba(31, 35, 41, 0.12);
  }
}

.ai-chat-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 18px;
  border-bottom: 1px solid #ebeef5;
  touch-action: none;
  cursor: grab;

  &:active {
    cursor: grabbing;
  }

  > div:first-child {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  strong {
    font-size: 16px;
    color: #1f2329;
  }

  span {
    font-size: 12px;
    color: #909399;
  }
}

.ai-chat-panel__actions {
  display: flex;
  align-items: center;
  gap: 2px;
  cursor: default;
}

.ai-chat-panel__suggestions {
  display: flex;
  flex-wrap: nowrap;
  gap: 8px;
  padding: 12px 20px 14px;
  overflow: hidden;
  background: transparent;
}

.ai-chat-panel__suggestion {
  flex: 1;
  display: flex;
    align-items: center;
    justify-content: center;
  min-width: 0;
  height: 30px;
  padding: 0 10px;
  border: 1px solid #b8d6ff;
  border-radius: 6px;
  color: #337ecc;
  background: #eef6ff;
  font-size: 13px;
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;

  &:hover {
    border-color: #409eff;
    background: #e4f1ff;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
}

.ai-chat-panel__body {
  flex: 1;
  min-height: 0;
  position: relative;
  display: flex;
}

.ai-chat-panel__messages {
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
  touch-action: pan-y;
  padding: 16px 20px 20px;
  background: #f7f8fa;
}

.ai-chat-panel__scroll-bottom {
  position: absolute;
  left: 50%;
  bottom: 16px;
  width: 30px;
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #409eff;
  border-radius: 50%;
  color: #409eff;
  background: #f5f7f9;
  box-shadow: 0 8px 18px rgba(31, 35, 41, 0.12);
  cursor: pointer;
  transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease, background 0.16s ease;
  transform: translateX(-50%);

  span {
    transform: translateY(-0.5px);
    font-size: 16px;
    font-weight: 900;
    line-height: 1;
  }

  &:hover {
    border-color: #c0c4cc;
    background: #f5f7fa;
    box-shadow: 0 10px 22px rgba(31, 35, 41, 0.16);
    transform: translateX(-50%) translateY(-1px);
  }
}

.ai-chat-panel__message {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  margin-bottom: 12px;

  .ai-chat-panel__bubble {
    max-width: 88%;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }

  .ai-chat-panel__content {
    width: 100%;
    padding: 11px 14px;
    border-radius: 8px;
    line-height: 1.52;
    font-size: 15px;
    word-break: break-word;
    box-sizing: border-box;
  }

  .ai-chat-panel__content :deep(p) {
    margin: 0;
  }

  &.is-user {
    align-items: flex-end;

    .ai-chat-panel__bubble {
      align-items: flex-end;
    }

    .ai-chat-panel__content {
      color: #ffffff;
      background: #409eff;
    }
  }

  &.is-assistant {
    .ai-chat-panel__content {
      color: #303133;
      background: #ffffff;
      border: 1px solid #ebeef5;
    }
  }
}

.ai-chat-panel__bubble-meta {
  width: 100%;
  min-height: 22px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 3px;
}

.ai-chat-panel__model-badge {
  max-width: 220px;
  padding: 2px 7px;
  border: 1px solid #d9ecff;
  border-radius: 999px;
  color: #79a4d7;
  background: rgba(236, 245, 255, 0.7);
  font-size: 11px;
  line-height: 16px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ai-chat-panel__copy {
  min-height: 20px;
  margin-top: 2px;
  padding: 0 4px;
  color: #909399;
  font-size: 12px;

  &:hover {
    color: #409eff;
  }
}

.ai-chat-panel__content.is-markdown {
  :deep(p) {
    margin: 0 0 5px;
  }

  :deep(p:last-child) {
    margin-bottom: 0;
  }

  :deep(h4) {
    margin: 7px 0 4px;
    font-size: 15px;
    line-height: 1.38;
    color: #1f2329;
  }

  :deep(code) {
    padding: 1px 5px;
    border-radius: 4px;
    color: #1f2329;
    background: #eef2f7;
    font-family: Consolas, Monaco, monospace;
    font-size: 13px;
  }

  :deep(pre) {
    margin: 6px 0;
    padding: 10px 12px;
    border-radius: 6px;
    background: #1f2937;
    overflow-x: auto;
  }

  :deep(pre code) {
    padding: 0;
    color: #e5e7eb;
    background: transparent;
    white-space: pre;
    line-height: 1.5;
  }

  :deep(.token-keyword) {
    color: #93c5fd;
  }

  :deep(.token-function) {
    color: #67e8f9;
  }

  :deep(.token-string) {
    color: #86efac;
  }

  :deep(.token-number) {
    color: #fbbf24;
  }

  :deep(.token-comment) {
    color: #94a3b8;
    font-style: italic;
  }

  :deep(hr) {
    margin: 10px 0;
    border: none;
    border-top: 1px solid #e4e7ed;
  }

  :deep(.ai-chat-panel__md-list) {
    margin-bottom: 3px;
  }
}

.ai-chat-panel__refs {
  max-width: 88%;
  margin-top: 6px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.ai-chat-panel__refs-title {
  font-size: 12px;
  color: #909399;
}

.ai-chat-panel__ref {
  display: grid;
  grid-template-columns: 18px 1fr;
  align-items: center;
  gap: 6px;
  padding: 5px 8px;
  border-radius: 5px;
  color: #337ecc;
  background: #ecf5ff;
  font-size: 12px;
  line-height: 1.35;
  text-decoration: none;
  word-break: break-word;

  &:hover {
    color: #409eff;
    background: #e1f0ff;
  }
}

.ai-chat-panel__ref-index {
  width: 18px;
  height: 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: #ffffff;
  background: #409eff;
  font-size: 11px;
}

.ai-chat-panel__footer {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 52px;
  gap: 12px;
  padding: 14px;
  border-top: 1px solid #ebeef5;
  background: #ffffff;

  &.has-model-select {
    grid-template-columns: minmax(0, 1fr) 178px 52px;
  }

  .el-button {
    height: 58px;
  }
}

.ai-chat-panel__model-field {
  align-self: center;
  height: 58px;
  display: grid;
  grid-template-rows: 17px 1fr;
  gap: 3px;
  min-width: 0;
  padding: 6px 10px 7px;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  background: #fbfdff;
  box-sizing: border-box;
  transition: border-color 0.16s ease, box-shadow 0.16s ease, background-color 0.16s ease;

  > span {
    color: #909399;
    font-size: 12px;
    line-height: 17px;
  }

  &:hover {
    border-color: #a8d3ff;
    background: #ffffff;
    box-shadow: 0 5px 14px rgba(64, 158, 255, 0.08);
  }
}

.ai-chat-panel__model-select {
  width: 100%;

  :deep(.el-select__wrapper) {
    min-height: 24px;
    padding: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
  }

  :deep(.el-select__selected-item) {
    color: #303133;
    font-size: 13px;
    font-weight: 600;
  }

  :deep(.el-select__placeholder) {
    font-size: 13px;
  }
}

@media (max-width: 640px) {
  .ai-chat-panel {
    width: calc(100vw - 20px);
    height: min(86dvh, calc(100dvh - 16px));
    min-height: 0;
  }

  .ai-chat-panel.is-page {
    width: calc(100vw - 16px);
    height: calc(100dvh - 84px);
    min-height: 0;
  }

  .ai-chat-panel__suggestion {
    flex: 1 1 100%;
    height: 32px;
  }

  .ai-chat-panel__messages {
    padding: 14px 16px 16px;
  }

  .ai-chat-panel__scroll-bottom {
    bottom: 14px;
  }

  .ai-chat-panel__message .ai-chat-panel__bubble,
  .ai-chat-panel__refs {
    max-width: 92%;
  }

  .ai-chat-panel__footer {
    grid-template-columns: minmax(0, 1fr) 46px;
    gap: 8px;
    padding: 10px;

    .el-button {
      height: 58px;
    }

    &.has-model-select {
      grid-template-columns: minmax(0, 1fr) minmax(122px, 140px) 46px;
    }
  }

  .ai-chat-panel__model-field,
  .ai-chat-panel__model-select {
    width: 100%;
  }
}
</style>

<style lang="scss">
.ai-chat-model-popper {
  z-index: 2147483640 !important;

  .el-select-dropdown__item {
    height: 32px;
    line-height: 32px;
    font-size: 13px;
  }
}
</style>
