<template>
  <div class="ai-config">
    <section class="ai-config__panel">
      <header class="ai-config__header">
        <div>
          <h2>AI 固定回复配置</h2>
          <p>这里配置聊天框快捷按钮的固定回复内容，保存后前台会直接使用，不再调用大模型。</p>
        </div>
        <el-button type="primary" :loading="saving" @click="updateAIInfo">
          保存配置
        </el-button>
      </header>

      <el-form
          class="ai-config__form"
          :model="aiInfo"
          label-position="top"
      >
        <el-form-item label="介绍自己">
          <el-input
              v-model="aiInfo.intro_reply"
              type="textarea"
              :rows="9"
              maxlength="4000"
              show-word-limit
              placeholder="点击“介绍你自己”时返回的固定文本"
          />
        </el-form-item>

        <el-form-item label="网站技术栈">
          <el-input
              v-model="aiInfo.tech_stack_reply"
              type="textarea"
              :rows="9"
              maxlength="4000"
              show-word-limit
              placeholder="点击“网站技术栈”时返回的固定文本"
          />
        </el-form-item>
      </el-form>
    </section>
  </div>
</template>

<script setup lang="ts">
import {ref} from 'vue';
import {ElMessage} from 'element-plus';
import {type AIConfig, getAIConfig, updateAIConfig} from '@/api/config';

const saving = ref(false);
const aiInfo = ref<AIConfig>({
  enable: true,
  qwen_api_key: '',
  qwen_base_url: '',
  qwen_model: '',
  qwen_embedding_model: '',
  embedding_dimensions: 1024,
  rag_index: '',
  article_base_url: '',
  temperature: 0.3,
  max_tokens: 2200,
  top_k: 8,
  request_timeout: 60,
  embedding_batch_size: 10,
  embedding_concurrency: 2,
  rag_maintenance_enable: true,
  rag_maintenance_spec: '@every 30m',
  rag_maintenance_batch_size: 50,
  intro_reply: '',
  tech_stack_reply: '',
  chat_models: [],
});

const getAIInfo = async () => {
  const res = await getAIConfig();
  if (res.code === 0) {
    aiInfo.value = res.data;
  }
};

getAIInfo();

const updateAIInfo = async () => {
  saving.value = true;
  try {
    const res = await updateAIConfig(aiInfo.value);
    if (res.code === 0) {
      ElMessage.success(res.msg || '保存成功');
      await getAIInfo();
    }
  } finally {
    saving.value = false;
  }
};
</script>

<style scoped lang="scss">
.ai-config {
  width: 100%;
  padding: 24px 28px 40px;
  box-sizing: border-box;
}

.ai-config__panel {
  max-width: 980px;
  padding: 24px 28px 30px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 12px 28px rgba(31, 35, 41, 0.06);
}

.ai-config__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 22px;
  padding-bottom: 18px;
  border-bottom: 1px solid #ebeef5;

  h2 {
    margin: 0;
    color: #1f2329;
    font-size: 22px;
    line-height: 1.3;
  }

  p {
    margin: 8px 0 0;
    color: #606266;
    font-size: 14px;
    line-height: 1.7;
  }

  .el-button {
    flex: 0 0 auto;
  }
}

.ai-config__form {
  :deep(.el-form-item) {
    margin-bottom: 24px;
  }

  :deep(.el-form-item__label) {
    margin-bottom: 8px;
    color: #303133;
    font-size: 15px;
    font-weight: 600;
    line-height: 1.4;
  }

  :deep(.el-textarea__inner) {
    padding: 14px 16px;
    color: #303133;
    font-size: 15px;
    line-height: 1.75;
    resize: vertical;
  }

  :deep(.el-input__count) {
    right: 12px;
    bottom: 8px;
    background: rgba(255, 255, 255, 0.86);
  }
}

@media (max-width: 768px) {
  .ai-config {
    padding: 16px;
  }

  .ai-config__panel {
    padding: 18px;
  }

  .ai-config__header {
    flex-direction: column;

    .el-button {
      width: 100%;
    }
  }
}
</style>
