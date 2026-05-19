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
        <div class="ai-list__summary-item ai-list__current-model">
          <div class="ai-list__field-head">
            <span>当前模型</span>
            <small>选择后会同步更新后端当前使用模型</small>
          </div>
          <el-select
              v-model="currentModel"
              class="ai-list__current-select"
              filterable
              :loading="currentModelSaving"
              :disabled="currentModelSaving || models.length === 0"
              :teleported="true"
              popper-class="ai-list-model-popper"
              placeholder="请选择当前模型"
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
            placeholder="粘贴模型清单，格式：模型名2026/06/15模型名2026/06/15，可连续粘贴多条"
        />
        <div class="ai-list__bulk-actions">
          <el-button type="success" icon="Plus" :loading="bulkSaving" @click="bulkAddModels">
            批量新增模型
          </el-button>
          <el-button icon="Delete" @click="clearBulkText">
            清空内容
          </el-button>
        </div>
      </div>

      <div class="ai-list__toolbar">
        <el-input
            v-model="searchKeyword"
            class="ai-list__search"
            clearable
            prefix-icon="Search"
            placeholder="搜索模型名称"
        />
        <el-select v-model="showFilter" class="ai-list__filter" placeholder="聊天框展示">
          <el-option label="全部展示状态" value="all" />
          <el-option label="聊天框展示" value="visible" />
          <el-option label="聊天框不展示" value="hidden" />
        </el-select>
        <el-date-picker
            v-model="expireRange"
            class="ai-list__date-filter"
            type="daterange"
            range-separator="至"
            start-placeholder="到期开始"
            end-placeholder="到期结束"
            value-format="YYYY/MM/DD"
            unlink-panels
        />
        <el-button @click="resetFilters">重置筛选</el-button>
      </div>

      <div class="ai-list__batchbar" :class="{'is-empty': selectedRows.length === 0}">
        <span>已选 {{ selectedRows.length }} 项</span>
        <div>
          <el-button
              size="small"
              type="primary"
              plain
              :disabled="selectedRows.length === 0"
              :loading="batchAction === 'show'"
              @click="bulkSetShowInChat(true)"
          >
            批量展示
          </el-button>
          <el-button
              size="small"
              plain
              :disabled="selectedRows.length === 0"
              :loading="batchAction === 'hide'"
              @click="bulkSetShowInChat(false)"
          >
            批量隐藏
          </el-button>
          <el-button
              size="small"
              type="danger"
              plain
              :disabled="selectedRows.length === 0"
              :loading="batchAction === 'delete'"
              @click="bulkDeleteSelected"
          >
            批量删除
          </el-button>
        </div>
      </div>

      <el-table
          ref="tableRef"
          v-loading="loading"
          :data="pagedModels"
          class="ai-list__table"
          :row-key="modelKey"
          height="560"
          empty-text="暂无模型"
          @selection-change="handleSelectionChange"
          @sort-change="handleSortChange"
      >
        <el-table-column type="selection" width="48" reserve-selection />
        <el-table-column type="index" label="#" width="70" :index="tableIndex" />
        <el-table-column label="模型名称" prop="name" min-width="300" sortable="custom">
          <template #default="{ row }">
            <div class="ai-list__model-name">
              <span>{{ row.name }}</span>
              <el-tag v-if="row.name === currentModel" type="success" size="small" effect="plain">
                当前使用
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="expire_at" label="到期时间" width="150" sortable="custom" />
        <el-table-column prop="show_in_chat" label="聊天框展示" width="140" align="center" sortable="custom">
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

      <div v-loading="loading" class="ai-list__mobile-list">
        <article
            v-for="item in pagedModels"
            :key="`mobile-${modelKey(item)}`"
            class="ai-list__mobile-card"
        >
          <div class="ai-list__mobile-card-head">
            <el-checkbox
                :model-value="isModelSelected(item)"
                :aria-label="`选择模型 ${item.name}`"
                @change="handleMobileSelectionChange(item, $event)"
            />
            <div class="ai-list__mobile-title">
              <strong>{{ item.name }}</strong>
              <el-tag v-if="item.name === currentModel" type="success" size="small" effect="plain">
                当前使用
              </el-tag>
            </div>
          </div>

          <div class="ai-list__mobile-meta">
            <span>到期时间</span>
            <strong>{{ item.expire_at || '未设置' }}</strong>
          </div>
          <div class="ai-list__mobile-meta">
            <span>聊天框展示</span>
            <el-switch
                v-model="item.show_in_chat"
                :loading="switchingKey === modelKey(item)"
                @change="toggleShowInChat(item)"
            />
          </div>

          <div class="ai-list__mobile-actions">
            <el-button
                size="small"
                type="primary"
                plain
                :disabled="item.name === currentModel"
                @click="changeCurrentModel(item.name)"
            >
              设为当前
            </el-button>
            <el-button size="small" type="warning" plain @click="openUpdateDialog(item)">
              编辑
            </el-button>
            <el-button size="small" type="danger" plain @click="removeModel(item)">
              删除
            </el-button>
          </div>
        </article>
        <el-empty
            v-if="!loading && pagedModels.length === 0"
            description="暂无模型"
            :image-size="80"
        />
      </div>

      <div class="ai-list__pagination">
        <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="sortedModels.length"
            :layout="paginationLayout"
            :pager-count="isMobile ? 3 : 7"
            :small="isMobile"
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
import {computed, onBeforeUnmount, onMounted, ref, watch} from 'vue';
import {ElMessage, ElMessageBox} from 'element-plus';
import {
  type AIChatModel,
  type AIModelInput,
  bulkCreateAIModels,
  createAIModel,
  deleteAIModel,
  getAIModelList,
  updateAdminCurrentAIModel,
  updateAIModel,
} from '@/api/ai';
import AIModelForm from '@/components/forms/AIModelForm.vue';

const loading = ref(false);
const bulkSaving = ref(false);
const formSaving = ref(false);
const formVisible = ref(false);
const switchingKey = ref('');
const currentModelSaving = ref(false);
const batchAction = ref('');
const bulkText = ref('');
const currentPage = ref(1);
const pageSize = ref(20);
const currentModel = ref('');
const syncedCurrentModel = ref('');
const embeddingModel = ref('');
const models = ref<AIChatModel[]>([]);
const editingModel = ref<AIModelInput | null>(null);
const tableRef = ref();
const selectedRows = ref<AIChatModel[]>([]);
const isMobile = ref(false);
const searchKeyword = ref('');
const showFilter = ref<'all' | 'visible' | 'hidden'>('all');
const expireRange = ref<[string, string] | [] | null>([]);
const sortState = ref<{
  prop: 'name' | 'expire_at' | 'show_in_chat' | '';
  order: 'ascending' | 'descending' | null;
}>({
  prop: 'expire_at',
  order: 'ascending',
});
const CURRENT_MODEL_EVENT = 'ai-current-model-updated';

const pageOffset = computed(() => (currentPage.value - 1) * pageSize.value);
const filteredModels = computed(() => {
  const keyword = searchKeyword.value.trim().toLowerCase();
  const [startDate, endDate] = expireRange.value || [];
  return models.value.filter(item => {
    const nameMatched = !keyword || item.name.toLowerCase().includes(keyword);
    const showMatched = showFilter.value === 'all'
        || (showFilter.value === 'visible' && item.show_in_chat)
        || (showFilter.value === 'hidden' && !item.show_in_chat);
    const expireAt = normalizeDate(item.expire_at || '');
    const dateMatched = (!startDate || expireAt >= startDate) && (!endDate || expireAt <= endDate);
    return nameMatched && showMatched && dateMatched;
  });
});
const sortedModels = computed(() => {
  const list = [...filteredModels.value];
  const {prop, order} = sortState.value;
  if (!prop || !order) {
    return list;
  }
  const factor = order === 'ascending' ? 1 : -1;
  return list.sort((a, b) => compareModelValue(a, b, prop) * factor);
});
const pagedModels = computed(() => sortedModels.value.slice(pageOffset.value, pageOffset.value + pageSize.value));
const selectedKeys = computed(() => new Set(selectedRows.value.map(item => modelKey(item))));
const paginationLayout = computed(() => isMobile.value
    ? 'total, prev, pager, next'
    : 'total, sizes, prev, pager, next, jumper');

watch([searchKeyword, showFilter, expireRange, pageSize], () => {
  currentPage.value = 1;
});

watch(sortedModels, value => {
  currentPage.value = Math.min(currentPage.value, Math.ceil(value.length / pageSize.value) || 1);
});

const updateViewport = () => {
  if (typeof window === 'undefined') {
    return;
  }
  isMobile.value = window.innerWidth <= 768;
};

const syncSelectedRowsWithModels = () => {
  if (selectedRows.value.length === 0) {
    return;
  }
  const latestModels = new Map(models.value.map(item => [modelKey(item), item]));
  selectedRows.value = selectedRows.value
      .map(item => latestModels.get(modelKey(item)))
      .filter(Boolean) as AIChatModel[];
};

const fetchModels = async () => {
  loading.value = true;
  try {
    const res = await getAIModelList();
    if (res.code === 0) {
      models.value = res.data.models || [];
      currentModel.value = res.data.current_model || '';
      syncedCurrentModel.value = res.data.current_model || '';
      embeddingModel.value = res.data.embedding_model || '';
      syncSelectedRowsWithModels();
      currentPage.value = Math.min(currentPage.value, Math.ceil(models.value.length / pageSize.value) || 1);
    }
  } finally {
    loading.value = false;
  }
};

const handleExternalCurrentModelUpdate = (event: Event) => {
  const detail = (event as CustomEvent<{ source?: string }>).detail;
  if (detail?.source === 'ai-list') {
    return;
  }
  void fetchModels();
};

onMounted(() => {
  updateViewport();
  window.addEventListener(CURRENT_MODEL_EVENT, handleExternalCurrentModelUpdate);
  window.addEventListener('resize', updateViewport);
});

onBeforeUnmount(() => {
  window.removeEventListener(CURRENT_MODEL_EVENT, handleExternalCurrentModelUpdate);
  window.removeEventListener('resize', updateViewport);
});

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

const clearBulkText = () => {
  bulkText.value = '';
  ElMessage.success('已清空');
};

const resetFilters = () => {
  searchKeyword.value = '';
  showFilter.value = 'all';
  expireRange.value = [];
  sortState.value = {
    prop: 'expire_at',
    order: 'ascending',
  };
  currentPage.value = 1;
};

const handleSelectionChange = (rows: AIChatModel[]) => {
  selectedRows.value = rows;
};

const isModelSelected = (model: AIChatModel) => selectedKeys.value.has(modelKey(model));

const toggleMobileSelection = (model: AIChatModel, checked: boolean) => {
  const nextSelected = new Map(selectedRows.value.map(item => [modelKey(item), item]));
  if (checked) {
    nextSelected.set(modelKey(model), model);
  } else {
    nextSelected.delete(modelKey(model));
  }
  selectedRows.value = [...nextSelected.values()];
  tableRef.value?.toggleRowSelection?.(model, checked);
};

const handleMobileSelectionChange = (model: AIChatModel, checked: string | number | boolean) => {
  toggleMobileSelection(model, Boolean(checked));
};

const handleSortChange = ({prop, order}: {
  prop: 'name' | 'expire_at' | 'show_in_chat';
  order: 'ascending' | 'descending' | null;
}) => {
  sortState.value = {
    prop: prop || '',
    order,
  };
};

const bulkSetShowInChat = async (showInChat: boolean) => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择模型');
    return;
  }
  const targets = selectedRows.value.filter(item => item.show_in_chat !== showInChat);
  if (targets.length === 0) {
    ElMessage.info(showInChat ? '所选模型已在聊天框展示' : '所选模型已隐藏');
    return;
  }
  batchAction.value = showInChat ? 'show' : 'hide';
  try {
    const results = await Promise.all(targets.map(model => updateAIModel({
      old_name: model.name,
      old_expire_at: model.expire_at,
      name: model.name,
      expire_at: model.expire_at,
      show_in_chat: showInChat,
    })));
    if (results.some(item => item.code !== 0)) {
      await fetchModels();
      return;
    }
    ElMessage.success(showInChat ? '已批量设为聊天框展示' : '已批量隐藏');
    await fetchModels();
    tableRef.value?.clearSelection?.();
    selectedRows.value = [];
  } finally {
    batchAction.value = '';
  }
};

const bulkDeleteSelected = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择模型');
    return;
  }
  await ElMessageBox.confirm(`确定删除选中的 ${selectedRows.value.length} 个模型吗？`, '批量删除模型', {
    type: 'warning',
    confirmButtonText: '确定',
    cancelButtonText: '取消',
  });
  batchAction.value = 'delete';
  try {
    const results = await Promise.all(selectedRows.value.map(model => deleteAIModel({
      name: model.name,
      expire_at: model.expire_at,
    })));
    if (results.some(item => item.code !== 0)) {
      await fetchModels();
      return;
    }
    ElMessage.success('已批量删除');
    await fetchModels();
    tableRef.value?.clearSelection?.();
    selectedRows.value = [];
  } finally {
    batchAction.value = '';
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
  if (!name || name === syncedCurrentModel.value) {
    return;
  }
  const previous = syncedCurrentModel.value;
  currentModel.value = name;
  currentModelSaving.value = true;
  try {
    const res = await updateAdminCurrentAIModel(name);
    if (res.code === 0) {
      syncedCurrentModel.value = name;
      window.dispatchEvent(new CustomEvent(CURRENT_MODEL_EVENT, {
        detail: {model: name, source: 'ai-list'},
      }));
      ElMessage.success('当前模型已更新');
      await fetchModels();
      return;
    }
    currentModel.value = previous;
  } catch {
    currentModel.value = previous;
  } finally {
    currentModelSaving.value = false;
  }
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

const compareModelValue = (a: AIChatModel, b: AIChatModel, prop: 'name' | 'expire_at' | 'show_in_chat' | '') => {
  if (prop === 'show_in_chat') {
    return Number(a.show_in_chat) - Number(b.show_in_chat);
  }
  if (prop === 'expire_at') {
    return normalizeDate(a.expire_at || '').localeCompare(normalizeDate(b.expire_at || ''));
  }
  return a.name.localeCompare(b.name, 'zh-Hans-CN', {numeric: true, sensitivity: 'base'});
};

const tableIndex = (index: number) => pageOffset.value + index + 1;
</script>

<style scoped lang="scss">
.ai-list {
  width: 100%;
  padding: 24px 28px 40px;
  box-sizing: border-box;
  overflow-x: hidden;
}

.ai-list__panel {
  width: 100%;
  max-width: 1100px;
  padding: 24px 28px 30px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 12px 28px rgba(31, 35, 41, 0.06);
  box-sizing: border-box;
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

.ai-list__field-head {
  min-height: 36px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 3px;

  span {
    color: #1f2329;
    font-size: 14px;
    font-weight: 700;
  }

  small {
    color: #909399;
    font-size: 12px;
    line-height: 1.25;
  }
}

.ai-list__current-select {
  width: 100%;

  :deep(.el-select__wrapper) {
    min-height: 40px;
    border-radius: 8px;
    box-shadow: 0 0 0 1px #dcdfe6 inset;
    transition: box-shadow 0.18s ease, background-color 0.18s ease;
  }

  :deep(.el-select__wrapper:hover) {
    box-shadow: 0 0 0 1px #a8d3ff inset;
  }

  :deep(.el-select__wrapper.is-focused) {
    box-shadow: 0 0 0 1px #409eff inset, 0 0 0 3px rgba(64, 158, 255, 0.12);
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

.ai-list__toolbar {
  display: grid;
  grid-template-columns: minmax(220px, 1fr) 160px 350px auto;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
  padding: 12px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  background: #fafcff;
}

.ai-list__search,
.ai-list__filter,
.ai-list__date-filter {
  width: 100%;
}

.ai-list__batchbar {
  min-height: 42px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
  padding: 8px 12px;
  border: 1px solid #d9ecff;
  border-radius: 8px;
  color: #337ecc;
  background: #f4f9ff;

  &.is-empty {
    color: #909399;
    background: #fafafa;
    border-color: #ebeef5;
  }

  > span {
    font-size: 13px;
  }

  > div {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;

    .el-button {
      margin-left: 0;
    }
  }
}

.ai-list__table {
  width: 100%;
}

.ai-list__mobile-list {
  display: none;
}

.ai-list__mobile-card {
  display: grid;
  gap: 12px;
  padding: 14px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 8px 18px rgba(31, 35, 41, 0.04);
}

.ai-list__mobile-card-head {
  display: grid;
  grid-template-columns: 24px minmax(0, 1fr);
  align-items: flex-start;
  gap: 10px;
}

.ai-list__mobile-title {
  min-width: 0;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;

  strong {
    min-width: 0;
    color: #1f2329;
    font-size: 14px;
    line-height: 1.45;
    overflow-wrap: anywhere;
  }
}

.ai-list__mobile-meta {
  min-height: 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 10px;
  border-radius: 6px;
  background: #f7f9fc;

  span {
    flex: 0 0 auto;
    color: #909399;
    font-size: 12px;
  }

  strong {
    min-width: 0;
    color: #303133;
    font-size: 13px;
    font-weight: 600;
    text-align: right;
    overflow-wrap: anywhere;
  }
}

.ai-list__mobile-actions {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;

  .el-button {
    width: 100%;
    margin-left: 0;
    padding-inline: 8px;
  }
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
    padding: 12px 10px 88px;
  }

  .ai-list__panel {
    padding: 14px 12px 18px;
  }

  .ai-list__header {
    flex-direction: column;
    gap: 12px;
    margin-bottom: 16px;
    padding-bottom: 14px;

    h2 {
      font-size: 20px;
    }

    p {
      margin-top: 6px;
      font-size: 13px;
      line-height: 1.55;
    }

    .el-button {
      width: 100%;
    }
  }

  .ai-list__summary {
    grid-template-columns: 1fr;
    gap: 14px;
    margin-bottom: 14px;
  }

  .ai-list__field-head {
    min-height: auto;
  }

  .ai-list__bulk {
    margin-bottom: 14px;
  }

  .ai-list__bulk-actions {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);

    .el-button {
      width: 100%;
    }
  }

  .ai-list__toolbar {
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 8px;
    padding: 10px;

    > .el-button {
      width: 100%;
    }
  }

  .ai-list__date-filter {
    max-width: 100%;
  }

  .ai-list__date-filter :deep(.el-range-input) {
    width: 0;
    min-width: 0;
    flex: 1;
    font-size: 12px;
  }

  .ai-list__date-filter :deep(.el-range-separator) {
    flex: 0 0 20px;
    padding: 0;
    font-size: 12px;
  }

  .ai-list__date-filter :deep(.el-range__icon),
  .ai-list__date-filter :deep(.el-range__close-icon) {
    flex: 0 0 16px;
    margin-inline: 0;
  }

  .ai-list__batchbar {
    align-items: flex-start;
    flex-direction: column;
    padding: 10px;

    > div {
      width: 100%;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
    }

    .el-button {
      width: 100%;
      padding-inline: 6px;
    }
  }

  .ai-list__table {
    display: none;
  }

  .ai-list__mobile-list {
    display: grid;
    gap: 10px;
  }

  .ai-list__pagination {
    justify-content: center;
    overflow-x: auto;
    padding-bottom: 2px;
  }

  .ai-list__pagination :deep(.el-pagination) {
    justify-content: center;
    flex-wrap: wrap;
    gap: 6px;
  }

  .ai-list__pagination :deep(.el-pagination__total) {
    width: 100%;
    margin-right: 0;
    text-align: center;
  }
}

@media (max-width: 420px) {
  .ai-list {
    padding-inline: 8px;
  }

  .ai-list__panel {
    padding-inline: 10px;
  }

  .ai-list__bulk-actions,
  .ai-list__batchbar > div,
  .ai-list__mobile-actions {
    grid-template-columns: 1fr;
  }
}
</style>

<style lang="scss">
.ai-list-model-popper {
  z-index: 4000 !important;

  .el-select-dropdown__item {
    height: 34px;
    line-height: 34px;
    font-size: 13px;
  }
}
</style>
