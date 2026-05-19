<template>
  <div id="app">
    <el-config-provider :locale="zhCn">
      <router-view/>
      <AIChatWidget v-if="$route.name !== 'ai'"/>
    </el-config-provider>
  </div>
</template>

<script setup lang="ts">
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import AIChatWidget from "@/components/common/AIChatWidget.vue";
</script>

<style scoped>
</style>
