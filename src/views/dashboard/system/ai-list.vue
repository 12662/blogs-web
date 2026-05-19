<template>
  <div class="ai-list">
    <section class="ai-list__panel">
      <header class="ai-list__header">
        <div>
          <h2>AI 列表</h2>
          <p>批量维护聊天模型，向量模型固定不可修改。</p>
        </div>
        <el-button type="primary" icon="Plus" @click="openCreateDialog">
          新增模型
        </el-button>
      </header>

      <div class="ai-list__summary">
        <div class="ai-list__summary-item">
          <span>向量模型</span>
          <el-input v-model="embeddingModel" disabled />
        </div>
        <div class="ai-list__summary-item">
          <span>当前聊天模型</span>
          <el-select
              v-model="currentModel"
              filterable
              placeholder="请选择当前聊天模型"
              @change="changeCurrentModel"
          >
            <el-option
                v-for="item in models"
                :key="modelKey(item)"
                :label="formatModelOption(item)"
                :value="item.name"
            />
          </el-select>
        </div>
      </div>

      <div class="ai-list__bulk">
        <el-input
            v-model="bulkText"
            type="textarea"
            :rows="5"
            resize="none"
            placeholder="llama-4-maverick-17b-128e-instruct2026/06/15llama-4-scout-17b-16e-instruct2026/06/15deepseek-r1-distill-llama-70b2026/06/15qwen3-vl-plus2026/06/16"
        />
        <div class="ai-list__bulk-actions">
          <el-button type="success" icon="Plus" :loading="bulkSaving" @click="bulkAddModels">
            批量新增模型
          </el-button>
          <el-button icon="Delete" @click="bulkText = ''">
            清空
          </el-button>
        </div>
      </div>

      <el-table
          v-loading="loading"
          :data="pagedModels"
          class="ai-list__table"
          :row-key="modelKey"
          height="560"
          empty-text="暂无模型"
      >
        <el-table-column type="index" label="#" width="70" :index="tableIndex" />
        <el-table-column label="模型名称" min-width="300">
          <template #default="{ row }">
            <div class="ai-list__model-name">
              <span>{{ row.name }}</span>
              <el-tag v-if="row.name === currentModel" type="success" size="small" effect="plain">
                当前使用
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="expire_at" label="到期时间" width="150" />
        <el-table-column label="聊天框展示" width="140" align="center">
          <template #default="{ row }">
            <el-switch
                v-model="row.show_in_chat"
                :loading="switchingKey === modelKey(row)"
                @change="toggleShowInChat(row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button
                size="small"
                type="primary"
                text
                :disabled="row.name === currentModel"
                @click="changeCurrentModel(row.name)"
            >
              设为当前
            </el-button>
            <el-button size="small" type="warning" text @click="openUpdateDialog(row)">
              编辑
            </el-button>
            <el-button size="small" type="danger" text @click="removeModel(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="ai-list__pagination">
        <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="models.length"
            layout="total, sizes, prev, pager, next, jumper"
        />
      </div>
    </section>

    <el-dialog
        v-model="formVisible"
        :title="editingModel ? '编辑模型' : '新增模型'"
        width="460"
        destroy-on-close
        align-center
    >
      <AIModelForm
          :model="editingModel"
          :loading="formSaving"
          @submit="submitModel"
          @cancel="formVisible = false"
      />
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {computed, ref} from 'vue';
import {ElMessage, ElMessageBox} from 'element-plus';
import {
  type AIChatModel,
  type AIModelInput,
  bulkCreateAIModels,
  createAIModel,
  deleteAIModel,
  getAIModelList,
  updateAIModel,
  updateCurrentAIModel
} from '@/api/ai';
import AIModelForm from '@/components/forms/AIModelForm.vue';

const loading = ref(false);
const bulkSaving = ref(false);
const formSaving = ref(false);
const formVisible = ref(false);
const switchingKey = ref('');
const bulkText = ref('');
const currentPage = ref(1);
const pageSize = ref(20);
const currentModel = ref('');
const embeddingModel = ref('');
const models = ref<AIChatModel[]>([]);
const editingModel = ref<AIModelInput | null>(null);

const pageOffset = computed(() => (currentPage.value - 1) * pageSize.value);
const pagedModels = computed(() => models.value.slice(pageOffset.value, pageOffset.value + pageSize.value));

const fetchModels = async () => {
  loading.value = true;
  try {
    const res = await getAIModelList();
    if (res.code === 0) {
      models.value = res.data.models || [];
      currentModel.value = res.data.current_model || '';
      embeddingModel.value = res.data.embedding_model || '';
      currentPage.value = Math.min(currentPage.value, Math.ceil(models.value.length / pageSize.value) || 1);
    }
  } finally {
    loading.value = false;
  }
};

fetchModels();

const openCreateDialog = () => {
  editingModel.value = null;
  formVisible.value = true;
};

const openUpdateDialog = (model: AIChatModel) => {
  editingModel.value = {
    name: model.name,
    expire_at: model.expire_at,
    show_in_chat: model.show_in_chat,
  };
  formVisible.value = true;
};

const submitModel = async (model: AIModelInput) => {
  if (!model.name) {
    ElMessage.warning('请输入模型名称');
    return;
  }
  formSaving.value = true;
  try {
    const res = editingModel.value
        ? await updateAIModel({
          old_name: editingModel.value.name,
          old_expire_at: editingModel.value.expire_at,
          ...model,
        })
        : await createAIModel(model);
    if (res.code === 0) {
      ElMessage.success(res.msg || '保存成功');
      formVisible.value = false;
      await fetchModels();
    }
  } finally {
    formSaving.value = false;
  }
};

const bulkAddModels = async () => {
  const parsedModels = parseBulkModels(bulkText.value);
  if (!parsedModels.length) {
    ElMessage.warning('没有识别到可新增的模型');
    return;
  }
  bulkSaving.value = true;
  try {
    const res = await bulkCreateAIModels(parsedModels);
    if (res.code === 0) {
      const skipped = res.data.skipped?.length || 0;
      ElMessage.success(`已新增 ${res.data.created} 个模型${skipped ? `，跳过 ${skipped} 个重复模型` : ''}`);
      bulkText.value = '';
      await fetchModels();
      currentPage.value = Math.ceil(models.value.length / pageSize.value) || 1;
    }
  } finally {
    bulkSaving.value = false;
  }
};

const parseBulkModels = (text: string): AIModelInput[] => {
  const result: AIModelInput[] = [];
  const seen = new Set<string>();
  const matcher = /([^\s,，;；]+?)(\d{4}\/\d{1,2}\/\d{1,2})/g;
  let match: RegExpExecArray | null;
  while ((match = matcher.exec(text)) !== null) {
    const name = match[1].trim();
    const expireAt = normalizeDate(match[2]);
    const key = `${name}__${expireAt}`;
    if (!name || seen.has(key)) {
      continue;
    }
    seen.add(key);
    result.push({
      name,
      expire_at: expireAt,
      show_in_chat: false,
    });
  }
  return result;
};

const toggleShowInChat = async (model: AIChatModel) => {
  switchingKey.value = modelKey(model);
  try {
    const res = await updateAIModel({
      old_name: model.name,
      old_expire_at: model.expire_at,
      name: model.name,
      expire_at: model.expire_at,
      show_in_chat: model.show_in_chat,
    });
    if (res.code === 0) {
      ElMessage.success('保存成功');
      await fetchModels();
    }
  } finally {
    switchingKey.value = '';
  }
};

const changeCurrentModel = async (name: string) => {
  if (!name || name === currentModel.value) {
    return;
  }
  const previous = currentModel.value;
  currentModel.value = name;
  const res = await updateCurrentAIModel(name);
  if (res.code === 0) {
    ElMessage.success('当前聊天模型已更新');
    await fetchModels();
    return;
  }
  currentModel.value = previous;
};

const removeModel = async (model: AIChatModel) => {
  await ElMessageBox.confirm(`确定删除模型「${model.name}」吗？`, '删除模型', {
    type: 'warning',
    confirmButtonText: '确定',
    cancelButtonText: '取消',
  });
  const res = await deleteAIModel({
    name: model.name,
    expire_at: model.expire_at,
  });
  if (res.code === 0) {
    ElMessage.success(res.msg || '删除成功');
    await fetchModels();
  }
};

const normalizeDate = (date: string) => {
  const parts = (date || '').trim().split('/');
  if (parts.length !== 3) {
    return (date || '').trim();
  }
  const [year, month, day] = parts;
  return `${year}/${month.padStart(2, '0')}/${day.padStart(2, '0')}`;
};

const modelKey = (item: Pick<AIChatModel, 'name' | 'expire_at'>) => `${item.name.trim()}__${normalizeDate(item.expire_at)}`;

const formatModelOption = (item: AIChatModel) => item.expire_at ? `${item.name}（${item.expire_at}）` : item.name;

const tableIndex = (index: number) => pageOffset.value + index + 1;
</script>

<style scoped lang="scss">
.ai-list {
  width: 100%;
  padding: 24px 28px 40px;
  box-sizing: border-box;
}

.ai-list__panel {
  max-width: 1100px;
  padding: 24px 28px 30px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 12px 28px rgba(31, 35, 41, 0.06);
}

.ai-list__header {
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
}

.ai-list__summary {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 18px;
  margin-bottom: 18px;
}

.ai-list__summary-item {
  display: grid;
  gap: 8px;

  span {
    color: #303133;
    font-size: 14px;
    font-weight: 600;
  }
}

.ai-list__bulk {
  display: grid;
  gap: 12px;
  margin-bottom: 18px;
}

.ai-list__bulk-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;

  .el-button {
    margin-left: 0;
  }
}

.ai-list__table {
  width: 100%;
}

.ai-list__pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.ai-list__model-name {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;

  span:first-child {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

@media (max-width: 768px) {
  .ai-list {
    padding: 16px;
  }

  .ai-list__panel {
    padding: 18px;
  }

  .ai-list__header {
    flex-direction: column;

    .el-button {
      width: 100%;
    }
  }

  .ai-list__summary {
    grid-template-columns: 1fr;
  }
}
</style>
