<template>
  <el-form class="ai-model-form" :model="form" label-position="top">
    <el-form-item label="模型名称" required>
      <el-input
          v-model="form.name"
          maxlength="200"
          placeholder="请输入模型名称"
          clearable
      />
    </el-form-item>

    <el-form-item label="到期时间">
      <el-input
          v-model="form.expire_at"
          placeholder="2026/06/15"
          clearable
      />
    </el-form-item>

    <el-form-item label="聊天框展示">
      <el-switch v-model="form.show_in_chat" />
    </el-form-item>

    <div class="ai-model-form__actions">
      <el-button type="primary" :loading="loading" @click="submit">
        确定
      </el-button>
      <el-button @click="$emit('cancel')">
        取消
      </el-button>
    </div>
  </el-form>
</template>

<script setup lang="ts">
import {watch, reactive} from 'vue';
import type {AIModelInput} from '@/api/ai';

const props = withDefaults(defineProps<{
  model?: AIModelInput | null;
  loading?: boolean;
}>(), {
  model: null,
  loading: false,
});

const emit = defineEmits<{
  submit: [model: AIModelInput];
  cancel: [];
}>();

const form = reactive<AIModelInput>({
  name: '',
  expire_at: '',
  show_in_chat: false,
});

watch(
    () => props.model,
    value => {
      form.name = value?.name || '';
      form.expire_at = value?.expire_at || '';
      form.show_in_chat = Boolean(value?.show_in_chat);
    },
    {immediate: true},
);

const normalizeDate = (date: string) => {
  const parts = (date || '').trim().split('/');
  if (parts.length !== 3) {
    return (date || '').trim();
  }
  const [year, month, day] = parts;
  return `${year}/${month.padStart(2, '0')}/${day.padStart(2, '0')}`;
};

const submit = () => {
  emit('submit', {
    name: form.name.trim(),
    expire_at: normalizeDate(form.expire_at),
    show_in_chat: form.show_in_chat,
  });
};
</script>

<style scoped lang="scss">
.ai-model-form__actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;

  .el-button {
    margin-left: 0;
  }
}
</style>
