<template>
  <div class="ai-page">
    <web-navbar :noScroll="true"/>
    <main class="ai-page__main">
      <AIChatPanel
          page-mode
          title="AI 智能助手"
          subtitle="基于天奇的个人知识库构建"
      />
    </main>
  </div>
</template>

<script setup lang="ts">
import WebNavbar from '@/components/layout/WebNavbar.vue';
import AIChatPanel from '@/components/common/AIChatPanel.vue';
</script>

<style scoped lang="scss">
.ai-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #f7fbff 0%, #ffffff 100%);
}

.ai-page__main {
  min-height: calc(100dvh - 30px);
    padding: 78px 24px 0px;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    box-sizing: border-box;
    width: 98vw;
}

@media (max-width: 640px) {
  .ai-page__main {
    min-height: calc(100dvh - 40px);
    padding: 56px 8px 12px;
  }
}
</style>
