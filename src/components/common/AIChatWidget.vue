<template>
  <div class="ai-chat-widget" :style="widgetStyle">
    <Transition name="ai-chat-widget-pop" mode="out-in" @after-leave="handleAfterLeave">
      <div
          v-if="!visible"
          key="trigger"
          class="ai-chat-widget__trigger-wrap"
          @pointerdown="startDrag"
      >
        <el-button
            class="ai-chat-widget__trigger"
            type="primary"
            @click="openWidget"
        >
          <span style="font-size: 14px;" >Ask AI</span>
          <el-icon style="font-size: 16px; margin-left: 6px;" >
            <ChatDotRound/>
          </el-icon>
        </el-button>
      </div>

      <AIChatPanel
          v-else
          key="panel"
          show-close
          @close="closeWidget"
          @drag-start="startDrag"
      />
    </Transition>
  </div>
</template>

<script setup lang="ts">
import {computed, ref, watch} from 'vue';
import {ChatDotRound} from '@element-plus/icons-vue';
import AIChatPanel from '@/components/common/AIChatPanel.vue';

const POSITION_KEY = 'ai-chat-widget-position';
const DEFAULT_BOTTOM = 250;
const TRIGGER_HEIGHT = 40;
const PANEL_MAX_HEIGHT = 760;
const TRIGGER_EDGE = 12;
const PANEL_EDGE = 4;

const loadPosition = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(POSITION_KEY) || '');
    if (typeof saved?.bottom === 'number') {
      return {bottom: saved.bottom};
    }
  } catch {
    // ignore invalid localStorage data
  }
  return {bottom: DEFAULT_BOTTOM};
};

const visible = ref(false);
const panelLeaving = ref(false);
const triggerLeaving = ref(false);
const dragMoved = ref(false);
const position = ref(loadPosition());
const keepPanelAnchor = computed(() => (visible.value && !triggerLeaving.value) || panelLeaving.value);

const widgetStyle = computed(() => ({
  right: keepPanelAnchor.value ? '2px' : '0px',
  bottom: `${keepPanelAnchor.value ? getPanelBottom(position.value.bottom) : getTriggerBottom(position.value.bottom)}px`,
}));

watch(
    position,
    value => {
      localStorage.setItem(POSITION_KEY, JSON.stringify(value));
    },
    {deep: true},
);

const openWidget = () => {
  if (dragMoved.value) {
    dragMoved.value = false;
    return;
  }
  panelLeaving.value = false;
  triggerLeaving.value = true;
  visible.value = true;
};

const closeWidget = () => {
  panelLeaving.value = true;
  visible.value = false;
};

const handleAfterLeave = (element: Element) => {
  const classList = (element as HTMLElement).classList;
  if (classList.contains('ai-chat-widget__trigger-wrap')) {
    triggerLeaving.value = false;
    return;
  }
  panelLeaving.value = false;
};

const startDrag = (event: PointerEvent) => {
  const target = event.target as HTMLElement;
  if (target.closest('button') && visible.value) {
    return;
  }
  if (visible.value) {
    event.preventDefault();
  }
  const startY = event.clientY;
  const startBottom = position.value.bottom;
  dragMoved.value = false;

  const handleMove = (moveEvent: PointerEvent) => {
    const dy = moveEvent.clientY - startY;
    if (Math.abs(dy) > 3) {
      dragMoved.value = true;
    }
    position.value = clampTriggerPosition({
      bottom: startBottom - dy,
    });
  };

  const handleUp = () => {
    window.removeEventListener('pointermove', handleMove);
    window.removeEventListener('pointerup', handleUp);
  };

  window.addEventListener('pointermove', handleMove);
  window.addEventListener('pointerup', handleUp);
};

const getPanelBottom = (bottom: number) => {
  const panelHeight = Math.min(PANEL_MAX_HEIGHT, window.innerHeight - PANEL_EDGE * 2);
  return clampBottom(bottom, panelHeight, PANEL_EDGE);
};

const getTriggerBottom = (bottom: number) => {
  return clampBottom(bottom, TRIGGER_HEIGHT, TRIGGER_EDGE);
};

const clampTriggerPosition = (next: { bottom: number }) => {
  return {
    bottom: getTriggerBottom(next.bottom),
  };
};

const clampBottom = (bottom: number, widgetHeight: number, edge: number) => {
  const maxBottom = Math.max(edge, window.innerHeight - widgetHeight - edge);
  return Math.min(Math.max(edge, bottom), maxBottom);
};
</script>

<style scoped lang="scss">
.ai-chat-widget {
  position: fixed;
  z-index: 2147483640;
}

.ai-chat-widget__trigger-wrap {
  display: flex;
  align-items: center;
  touch-action: none;
  cursor: grab;

  &:active {
    cursor: grabbing;
  }
}

.ai-chat-widget__trigger {
  min-width: 78px;
  height: 40px;
  padding: 0 8px 0 12px;
  border: 1px solid rgba(64, 158, 255, 0.36);
  border-right: none;
  border-radius: 999px 0 0 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: #337ecc;
  background: rgba(255, 255, 255, 0.94);
  box-shadow: 0 10px 24px rgba(31, 35, 41, 0.13);
  cursor: inherit;
  backdrop-filter: blur(8px);

  :deep(.el-icon) {
    color: #409eff;
    font-size: 18px;
  }

  span {
    color: #2b5f9e;
    font-size: 12px;
    font-weight: 700;
    line-height: 40px;
    letter-spacing: 0;
    text-align: center;
    white-space: nowrap;
  }

  &:hover,
  &:focus {
    color: #1f2329;
    border-color: #8cc5ff;
    background: #ffffff;
  }
}

.ai-chat-widget-pop-enter-active,
.ai-chat-widget-pop-leave-active {
  transition: opacity 0.2s ease, transform 0.24s cubic-bezier(0.2, 0.8, 0.2, 1);
  transform-origin: right bottom;
}

.ai-chat-widget-pop-enter-from,
.ai-chat-widget-pop-leave-to {
  opacity: 0;
  transform: translate(24px, 24px) scale(0.9);
}

.ai-chat-widget-pop-enter-to,
.ai-chat-widget-pop-leave-from {
  opacity: 1;
  transform: translate(0, 0) scale(1);
}

.ai-chat-widget__trigger-wrap.ai-chat-widget-pop-enter-active,
.ai-chat-widget__trigger-wrap.ai-chat-widget-pop-leave-active {
  transition: opacity 0.16s ease, transform 0.18s ease;
  transform-origin: right center;
}

.ai-chat-widget__trigger-wrap.ai-chat-widget-pop-enter-from,
.ai-chat-widget__trigger-wrap.ai-chat-widget-pop-leave-to {
  opacity: 0;
  transform: scale(0.96);
}

.ai-chat-widget__trigger-wrap.ai-chat-widget-pop-enter-to,
.ai-chat-widget__trigger-wrap.ai-chat-widget-pop-leave-from {
  opacity: 1;
  transform: scale(1);
}
</style>
